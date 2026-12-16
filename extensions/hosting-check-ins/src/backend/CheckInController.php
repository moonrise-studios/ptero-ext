<?php

declare(strict_types=1);

namespace MoonriseHostingCheckIns;

use Illuminate\Database\Query\Builder;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Http\Response;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\Rule;
use Pterodactyl\Models\Server;

class CheckInController
{
    private const TABLE = 'ext_moonrise_hosting_check_ins';

    public function adminIndex(): JsonResponse
    {
        $grammar = DB::connection()->getQueryGrammar();
        $checkInOwner = $grammar->wrap('check_ins.owner_id');
        $serverOwner = $grammar->wrap('servers.owner_id');
        $servers = DB::table('servers')->orderBy('name')->orderBy('id')->get(['id', 'name']);
        $checkIns = DB::table(self::TABLE.' as check_ins')
            ->join('servers', 'servers.id', '=', 'check_ins.server_id')
            ->join('nodes', 'nodes.id', '=', 'servers.node_id')
            ->join('users', 'users.id', '=', 'servers.owner_id')
            ->selectSub(
                DB::table('server_transfers')->select('id')
                    ->whereColumn('server_transfers.server_id', 'servers.id')
                    ->whereNull('successful')->limit(1),
                'active_transfer',
            )
            ->whereNull('check_ins.closed_at')
            ->orderBy('check_ins.due_on')
            ->orderBy('check_ins.id')
            ->addSelect([
                'check_ins.id', 'check_ins.due_on', 'check_ins.response',
                'servers.name as server_name', 'users.username as owner',
                'servers.status', 'nodes.maintenance_mode',
                DB::raw("CASE WHEN $checkInOwner = $serverOwner THEN 0 ELSE 1 END as owner_changed"),
            ])
            ->get()
            ->map(function (object $checkIn): object {
                $checkIn->access_blocked = (bool) $checkIn->maintenance_mode || $checkIn->active_transfer !== null
                    || $checkIn->status !== null;
                unset($checkIn->maintenance_mode, $checkIn->active_transfer, $checkIn->status);

                return $checkIn;
            });

        return response()->json(['data' => $checkIns, 'servers' => $servers, 'today' => now()->toDateString()]);
    }

    public function open(Request $request): Response
    {
        $data = $request->validate([
            'server_id' => ['required', 'integer', 'min:1'],
            'days' => ['required', 'integer', 'min:1', 'max:90'],
        ]);

        DB::transaction(function () use ($data): void {
            $server = Server::query()->lockForUpdate()->findOrFail($data['server_id']);
            abort_if(
                DB::table(self::TABLE)->where('server_id', $server->id)->whereNull('closed_at')->exists(),
                409,
                'Close the existing check-in before opening another.',
            );
            abort_if($server->status !== null, 409, 'The server is currently unavailable to its owner.');
            $server->validateCurrentState();

            DB::table(self::TABLE)->insert([
                'server_id' => $server->id,
                'owner_id' => $server->owner_id,
                'opened_at' => now(),
                'due_on' => now()->addDays((int) $data['days'])->toDateString(),
            ]);
        });

        return response()->noContent();
    }

    public function close(int $id): Response
    {
        $updated = DB::table(self::TABLE)->where('id', $id)->whereNull('closed_at')->update(['closed_at' => now()]);
        abort_unless($updated === 1, 404);

        return response()->noContent();
    }

    public function ownerIndex(Request $request, Server $server): JsonResponse
    {
        $checkIn = $this->ownerCheckIns($request, $server)->first(['id', 'due_on', 'response']);

        return response()->json(['data' => $checkIn]);
    }

    public function respond(Request $request, Server $server, int $id): Response
    {
        $checkIn = $this->ownerCheckIns($request, $server)->where('id', $id);
        $data = $request->validate(['response' => ['required', 'string', Rule::in(['keep', 'release'])]]);
        $updated = $checkIn->whereNull('response')->update(['response' => $data['response'], 'responded_at' => now()]);
        abort_unless($updated === 1, 409, 'This check-in is already answered or closed.');

        return response()->noContent();
    }

    private function ownerCheckIns(Request $request, Server $server): Builder
    {
        abort_unless($request->user()->id === $server->owner_id, 403);

        return DB::table(self::TABLE)
            ->where('server_id', $server->id)
            ->where('owner_id', $server->owner_id)
            ->whereExists(fn (Builder $query) => $query->selectRaw('1')->from('servers')
                ->whereColumn('servers.id', self::TABLE.'.server_id')
                ->whereColumn('servers.owner_id', self::TABLE.'.owner_id'))
            ->whereNull('closed_at');
    }
}

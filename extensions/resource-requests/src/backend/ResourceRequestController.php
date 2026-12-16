<?php

declare(strict_types=1);

namespace MoonriseResourceRequests;

use Illuminate\Database\Query\Builder;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Http\Response;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\Rule;
use Pterodactyl\Models\Server;

class ResourceRequestController
{
    private const TABLE = 'ext_moonrise_resource_requests';

    public function adminIndex(): JsonResponse
    {
        $grammar = DB::connection()->getQueryGrammar();
        $status = $grammar->wrap('requests.status');
        $requestOwner = $grammar->wrap('requests.owner_id');
        $serverOwner = $grammar->wrap('servers.owner_id');
        $requests = DB::table(self::TABLE.' as requests')
            ->join('servers', 'servers.id', '=', 'requests.server_id')
            ->leftJoin('users', 'users.id', '=', 'requests.owner_id')
            ->orderByRaw("CASE WHEN $status = ? THEN 0 ELSE 1 END", ['pending'])
            ->orderByDesc('requests.id')
            ->paginate(25, [
                'requests.id', 'requests.server_id', 'requests.memory', 'requests.disk', 'requests.ports', 'requests.reason',
                'requests.status', 'requests.review_note', 'requests.submitted_at',
                'servers.name as server_name', 'servers.memory as current_memory', 'servers.disk as current_disk',
                'servers.allocation_limit as current_ports', 'users.username as owner', 'requests.owner_id',
                DB::raw("CASE WHEN $requestOwner = $serverOwner THEN 0 ELSE 1 END as owner_changed"),
            ]);

        return response()->json($requests);
    }

    public function ownerIndex(Request $request, Server $server): JsonResponse
    {
        $this->requireOwner($request, $server);
        $requests = DB::table(self::TABLE)
            ->where('server_id', $server->id)
            ->where('owner_id', $server->owner_id)
            ->whereExists($this->currentOwner(...))
            ->orderByDesc('id')
            ->get(['id', 'memory', 'disk', 'ports', 'reason', 'status', 'review_note', 'submitted_at']);

        return response()->json(['data' => $requests, 'port_limit' => $server->allocation_limit]);
    }

    public function submit(Request $request, Server $server): Response
    {
        $this->requireOwner($request, $server);
        $data = $request->validate([
            'memory' => ['nullable', 'required_without_all:disk,ports', 'integer', 'min:1', 'max:2147483647'],
            'disk' => ['nullable', 'required_without_all:memory,ports', 'integer', 'min:1', 'max:2147483647'],
            'ports' => ['nullable', 'required_without_all:memory,disk', 'integer', 'min:0', 'max:65535'],
            'reason' => ['required', 'string', 'max:2000'],
        ]);

        DB::transaction(function () use ($request, $server, $data): void {
            $currentServer = Server::query()->lockForUpdate()->findOrFail($server->id);
            $this->requireOwner($request, $currentServer);
            $pending = DB::table(self::TABLE)
                ->where('server_id', $server->id)
                ->where('owner_id', $currentServer->owner_id)
                ->where('status', 'pending')
                ->exists();
            abort_if($pending, 409, 'There is already a pending request for this server.');

            DB::table(self::TABLE)->insert([
                ...$data,
                'server_id' => $server->id,
                'owner_id' => $currentServer->owner_id,
                'submitted_at' => now(),
            ]);
        });

        return response()->noContent();
    }

    public function review(Request $request, int $id): Response
    {
        $data = $request->validate([
            'status' => ['required', 'string', Rule::in(['approved', 'declined'])],
            'review_note' => ['nullable', 'string', 'max:2000'],
        ]);

        $updated = DB::table(self::TABLE)
            ->where('id', $id)
            ->where('status', 'pending')
            ->when($data['status'] === 'approved', fn (Builder $query) => $query->whereExists($this->currentOwner(...)))
            ->update([
                ...$data,
                'reviewed_at' => now(),
            ]);
        abort_unless($updated === 1, 409, 'This request has already been reviewed, or the server changed owner.');

        return response()->noContent();
    }

    private function requireOwner(Request $request, Server $server): void
    {
        abort_unless($request->user()->id === $server->owner_id, 403);
    }

    private function currentOwner(Builder $query): void
    {
        $query->selectRaw('1')->from('servers')
            ->whereColumn('servers.id', self::TABLE.'.server_id')
            ->whereColumn('servers.owner_id', self::TABLE.'.owner_id');
    }
}

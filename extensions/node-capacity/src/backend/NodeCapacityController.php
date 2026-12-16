<?php

declare(strict_types=1);

namespace MoonriseNodeCapacity;

use Illuminate\Http\JsonResponse;
use Pterodactyl\Models\Node;

class NodeCapacityController
{
    public function __invoke(): JsonResponse
    {
        $nodes = Node::query()
            ->select(['id', 'name', 'location_id', 'maintenance_mode', 'memory', 'memory_overallocate', 'disk', 'disk_overallocate'])
            ->with('location:id,short')
            ->withSum('servers as sum_memory', 'memory')
            ->withSum('servers as sum_disk', 'disk')
            ->withCount([
                'servers',
                'servers as unlimited_memory_count' => fn ($query) => $query->where('memory', 0),
                'servers as unlimited_disk_count' => fn ($query) => $query->where('disk', 0),
                'allocations',
                'allocations as free_allocations_count' => fn ($query) => $query->whereNull('server_id'),
            ])
            ->orderBy('name')
            ->orderBy('id')
            ->get()
            ->map(function (Node $node): array {
                $allocated = $node->allocatedResources();

                return [
                    'id' => $node->id,
                    'name' => $node->name,
                    'location' => $node->location?->short,
                    'maintenance' => $node->isUnderMaintenance(),
                    'servers' => (int) $node->servers_count,
                    'ports' => (int) $node->allocations_count,
                    'free_ports' => (int) $node->free_allocations_count,
                    'memory' => $this->resource($node->memory, $node->memory_overallocate, $allocated['memory'], (int) $node->unlimited_memory_count),
                    'disk' => $this->resource($node->disk, $node->disk_overallocate, $allocated['disk'], (int) $node->unlimited_disk_count),
                ];
            });

        return response()->json(['data' => $nodes], headers: ['Cache-Control' => 'no-store']);
    }

    /** @return array{configured: int, limit: int, allocated: int, unlimited: int} */
    private function resource(int $configured, int $overallocate, int $allocated, int $unlimited): array
    {
        // Match the Panel's deployment limit, expressed in whole MiB.
        $limit = $configured + (int) floor($configured * $overallocate / 100);

        return ['configured' => $configured, 'limit' => $limit, 'allocated' => $allocated, 'unlimited' => $unlimited];
    }
}

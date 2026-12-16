<?php

declare(strict_types=1);

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    private const TABLE = 'ext_moonrise_resource_requests';

    private const SERVER_STATUS = ['server_id', 'owner_id', 'status'];

    private const QUEUE_STATUS = ['status', 'id'];

    public function up(): void
    {
        $foreignKey = 'mrr_server_fk_'.substr(hash('sha256', Schema::getConnection()->getTablePrefix()), 0, 12);
        if (Schema::hasTable(self::TABLE)) {
            // A failed MySQL index creation can leave an otherwise usable table behind.
            $hasForeignKey = Schema::hasForeignKey(self::TABLE, ['server_id']);
            $hasServerIndex = Schema::hasIndex(self::TABLE, self::SERVER_STATUS);
            $hasQueueIndex = Schema::hasIndex(self::TABLE, self::QUEUE_STATUS);
            Schema::table(self::TABLE, function (Blueprint $table) use ($foreignKey, $hasForeignKey, $hasServerIndex, $hasQueueIndex): void {
                if (! $hasForeignKey) {
                    $table->foreign('server_id', $foreignKey)->references('id')->on('servers')->cascadeOnDelete();
                }
                if (! $hasServerIndex) {
                    $table->index(self::SERVER_STATUS, 'mrr_server_status_idx');
                }
                if (! $hasQueueIndex) {
                    $table->index(self::QUEUE_STATUS, 'mrr_queue_status_idx');
                }
            });

            return;
        }

        Schema::create(self::TABLE, function (Blueprint $table) use ($foreignKey): void {
            $table->id();
            $table->unsignedInteger('server_id');
            $table->foreign('server_id', $foreignKey)->references('id')->on('servers')->cascadeOnDelete();
            $table->unsignedInteger('owner_id');
            $table->unsignedInteger('memory')->nullable();
            $table->unsignedInteger('disk')->nullable();
            $table->unsignedInteger('ports')->nullable();
            $table->text('reason');
            $table->string('status', 16)->default('pending');
            $table->text('review_note')->nullable();
            $table->timestamp('submitted_at');
            $table->timestamp('reviewed_at')->nullable();
            $table->index(self::SERVER_STATUS, 'mrr_server_status_idx');
            $table->index(self::QUEUE_STATUS, 'mrr_queue_status_idx');
        });
    }

    public function down(): void
    {
        Schema::dropIfExists(self::TABLE);
    }
};

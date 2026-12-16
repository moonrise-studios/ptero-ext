<?php

declare(strict_types=1);

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    private const TABLE = 'ext_moonrise_hosting_check_ins';

    private const OPEN_CHECK_IN_COLUMNS = ['server_id', 'owner_id', 'closed_at'];

    public function up(): void
    {
        $foreignKey = 'mhc_server_fk_'.substr(hash('sha256', Schema::getConnection()->getTablePrefix()), 0, 12);
        if (Schema::hasTable(self::TABLE)) {
            // MySQL can leave the table and foreign key in place after an index creation fails.
            if (! Schema::hasForeignKey(self::TABLE, ['server_id'])) {
                Schema::table(self::TABLE, function (Blueprint $table) use ($foreignKey): void {
                    $table->foreign('server_id', $foreignKey)->references('id')->on('servers')->cascadeOnDelete();
                });
            }
            if (! Schema::hasIndex(self::TABLE, self::OPEN_CHECK_IN_COLUMNS)) {
                Schema::table(self::TABLE, function (Blueprint $table): void {
                    $table->index(self::OPEN_CHECK_IN_COLUMNS, 'mhc_open_check_ins_idx');
                });
            }

            return;
        }

        Schema::create(self::TABLE, function (Blueprint $table) use ($foreignKey): void {
            $table->id();
            $table->unsignedInteger('server_id');
            $table->foreign('server_id', $foreignKey)->references('id')->on('servers')->cascadeOnDelete();
            $table->unsignedInteger('owner_id');
            $table->timestamp('opened_at');
            $table->date('due_on');
            $table->string('response', 16)->nullable();
            $table->timestamp('responded_at')->nullable();
            $table->timestamp('closed_at')->nullable();
            $table->index(self::OPEN_CHECK_IN_COLUMNS, 'mhc_open_check_ins_idx');
        });
    }

    public function down(): void
    {
        Schema::dropIfExists(self::TABLE);
    }
};

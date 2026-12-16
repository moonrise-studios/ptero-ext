<?php

declare(strict_types=1);

namespace MoonrisePanelAlerts;

use Illuminate\Database\Eloquent\Model;

class PanelAlert extends Model
{
    public const SEVERITIES = ['info', 'warning', 'alert'];

    public $timestamps = false;

    protected $table = 'ext_moonrise_panel_alerts';

    protected $fillable = ['title', 'message', 'severity', 'enabled'];

    protected $attributes = ['enabled' => false];

    protected function casts(): array
    {
        return ['enabled' => 'boolean'];
    }
}

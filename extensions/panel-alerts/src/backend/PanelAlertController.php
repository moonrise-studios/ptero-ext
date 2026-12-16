<?php

declare(strict_types=1);

namespace MoonrisePanelAlerts;

use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;

class PanelAlertController
{
    public function index(): JsonResponse
    {
        return response()->json(['data' => PanelAlert::query()->latest('id')->get()]);
    }

    public function active(): JsonResponse
    {
        $alerts = PanelAlert::query()
            ->where('enabled', true)
            ->orderByRaw("CASE severity WHEN 'alert' THEN 0 WHEN 'warning' THEN 1 ELSE 2 END")
            ->latest('id')
            ->get(['id', 'title', 'message', 'severity']);

        return response()->json(['data' => $alerts], headers: ['Cache-Control' => 'no-store']);
    }

    public function store(Request $request): JsonResponse
    {
        $alert = PanelAlert::query()->create($this->validateContent($request));

        return response()->json(['data' => $alert], 201);
    }

    public function update(Request $request, PanelAlert $alert): JsonResponse
    {
        $alert->update($this->validateContent($request));

        return response()->json(['data' => $alert->refresh()]);
    }

    public function setEnabled(Request $request, PanelAlert $alert): JsonResponse
    {
        $alert->update($request->validate(['enabled' => ['required', 'boolean']]));

        return response()->json(['data' => $alert->refresh()]);
    }

    private function validateContent(Request $request): array
    {
        return $request->validate([
            'title' => ['required', 'string', 'max:120'],
            'message' => ['required', 'string', 'max:2000'],
            'severity' => ['required', 'string', Rule::in(PanelAlert::SEVERITIES)],
        ]);
    }
}

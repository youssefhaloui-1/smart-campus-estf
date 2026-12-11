<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Ressource;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;

class RessourceController extends Controller
{
    // GET /api/ressources?type=...&capacite_min=...
    public function index(Request $request)
    {
        $filtres = $request->validate([
            'type' => ['nullable', Rule::in(['GRAND_AMPHI', 'AMPHI', 'SALLE_INFO', 'SALLE_COURS', 'SALLE_TRAVAIL', 'MATERIEL'])],
            'capacite_min' => ['nullable', 'integer', 'min:1'],
        ]);

        $ressources = Ressource::with('equipements')
            ->where('statut_actif', true)
            ->when($filtres['type'] ?? null, fn ($q, $type) => $q->where('type', $type))
            ->when($filtres['capacite_min'] ?? null, fn ($q, $min) => $q->where('capacite', '>=', $min))
            ->orderBy('nom_ressource')
            ->get();

        return response()->json($ressources);
    }

    // GET /api/ressources/{id}
    public function show(Request $request, Ressource $ressource)
    {
        // Une ressource désactivée n'est visible que par l'administrateur
        abort_unless($ressource->statut_actif || $request->user()->role === 'ADMINISTRATEUR', 404);

        return response()->json($ressource->load('equipements'));
    }
}
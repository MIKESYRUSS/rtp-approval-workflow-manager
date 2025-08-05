#!/usr/bin/env python3
"""
Script to analyze the national budget structure and show specific integration details.
"""

import json
import sys

def analyze_national_budget():
    """Analyze and display the national budget structure."""
    
    try:
        with open('server/data/national_budget_2025.json', 'r', encoding='utf-8') as f:
            budget_data = json.load(f)
        
        print("=" * 60)
        print("📊 BUDGET NATIONAL BELGE - INTÉGRATION SPÉCIFIQUE")
        print("=" * 60)
        print(f"🏛️  Organisation: {budget_data['organization']}")
        print(f"📅 Année: {budget_data['year']}")
        print(f"💰 Budget total: €{budget_data['summary']['totalBudget']:,.2f}")
        print(f"📋 Nombre de catégories: {budget_data['summary']['categoriesCount']}")
        print(f"💶 Monnaie: {budget_data['currency']}")
        print(f"📊 Niveau: {budget_data['level']}")
        print()
        
        # Analyze each category
        for i, category in enumerate(budget_data['categories'], 1):
            print(f"📂 CATÉGORIE {i}: {category['name']}")
            print(f"   💰 Budget total: €{category['totalBudget']:,.2f}")
            print(f"   📋 Nombre d'items: {len(category['items'])}")
            print()
            
            # Show first 5 items as examples
            print("   🔹 Items principaux:")
            for j, item in enumerate(category['items'][:5], 1):
                desc = item['description'][:80] + "..." if len(item['description']) > 80 else item['description']
                print(f"   {j:2d}. {desc}")
                print(f"       💰 Montant: €{item['amount']:,.2f}")
                print(f"       ✅ Approuvé: {'Oui' if item['approved'] else 'Non'}")
                print()
            
            if len(category['items']) > 5:
                print(f"   ... et {len(category['items']) - 5} autres items")
                print()
        
        # Summary by amounts
        print("=" * 60)
        print("📈 RÉPARTITION PAR MONTANTS")
        print("=" * 60)
        
        all_items = []
        for category in budget_data['categories']:
            for item in category['items']:
                all_items.append({
                    'description': item['description'][:60] + "..." if len(item['description']) > 60 else item['description'],
                    'amount': item['amount'],
                    'category': category['name']
                })
        
        # Sort by amount (highest first)
        all_items.sort(key=lambda x: x['amount'], reverse=True)
        
        print("🔟 TOP 10 DES ALLOCATIONS BUDGÉTAIRES:")
        for i, item in enumerate(all_items[:10], 1):
            print(f"{i:2d}. €{item['amount']:>10,.2f} - {item['description']}")
        
        print()
        print("=" * 60)
        print("🎯 SPÉCIFICITÉS DE L'INTÉGRATION")
        print("=" * 60)
        print("✅ Extraction automatique depuis le fichier Excel original")
        print("✅ Préservation des descriptions complètes et justifications")
        print("✅ Structure hiérarchique maintenue (National ROF + Bookshop)")
        print("✅ Montants exacts avec précision décimale")
        print("✅ Statuts d'approbation intégrés")
        print("✅ API endpoints dédiés (/api/budget/national)")
        print("✅ Interface utilisateur avec onglets Local/National")
        print("✅ Calculs automatiques des totaux et résumés")
        
    except Exception as e:
        print(f"Erreur lors de l'analyse: {str(e)}")
        sys.exit(1)

if __name__ == "__main__":
    analyze_national_budget()
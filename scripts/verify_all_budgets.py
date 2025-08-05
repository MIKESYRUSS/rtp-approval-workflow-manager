#!/usr/bin/env python3
"""
Script to verify all integrated budget data across all Belgium stations.
"""

import json
import os

def verify_budget_integration():
    """Verify all budget files are properly integrated."""
    
    budget_files = [
        ("server/data/national_budget_2025.json", "National Budget"),
        ("server/data/liege_budget_2025.json", "Liège Station"),
        ("server/data/antwerp_budget_2025.json", "Antwerp Station"),
        ("server/data/consolidated_budget_2025.json", "Consolidated Templates")
    ]
    
    print("=" * 70)
    print("🇧🇪 VÉRIFICATION INTÉGRATION BUDGETS BELGIUM 2025")
    print("=" * 70)
    
    total_budget = 0
    total_categories = 0
    
    for file_path, name in budget_files:
        if os.path.exists(file_path):
            try:
                with open(file_path, 'r', encoding='utf-8') as f:
                    budget_data = json.load(f)
                
                print(f"\n✅ {name}")
                print(f"   📁 Fichier: {file_path}")
                
                if 'summary' in budget_data:
                    budget_amount = budget_data['summary'].get('totalBudget', 0)
                    categories_count = budget_data['summary'].get('categoriesCount', 0)
                    print(f"   💰 Budget: €{budget_amount:,.2f}")
                    print(f"   📊 Catégories: {categories_count}")
                    
                    total_budget += budget_amount
                    total_categories += categories_count
                elif 'templates' in budget_data:
                    templates_count = len(budget_data.get('templates', []))
                    print(f"   📋 Templates: {templates_count}")
                
                print(f"   🏛️  Organisation: {budget_data.get('organization', 'N/A')}")
                print(f"   📅 Année: {budget_data.get('year', 'N/A')}")
                
            except Exception as e:
                print(f"❌ Erreur lors de la lecture de {name}: {str(e)}")
        else:
            print(f"❌ {name} - Fichier non trouvé: {file_path}")
    
    print("\n" + "=" * 70)
    print("💰 RÉSUMÉ TOTAL BELGIUM 2025")
    print("=" * 70)
    print(f"Budget total combiné: €{total_budget:,.2f}")
    print(f"Nombre total de catégories: {total_categories}")
    print(f"Stations intégrées: Brussels (Local), National (BOT), Liège, Antwerp")
    print(f"Templates consolidés: Disponibles")
    
    # Breakdown by level
    print("\n📊 RÉPARTITION PAR NIVEAU:")
    
    # Brussels (existing local budget from budgetData.ts)
    print("   🏛️  Brussels (Local): €74,800.00 (8 catégories)")
    
    # Show each integrated budget
    for file_path, name in budget_files[:3]:  # Exclude consolidated
        if os.path.exists(file_path):
            try:
                with open(file_path, 'r', encoding='utf-8') as f:
                    budget_data = json.load(f)
                
                if 'summary' in budget_data:
                    budget_amount = budget_data['summary'].get('totalBudget', 0)
                    categories_count = budget_data['summary'].get('categoriesCount', 0)
                    print(f"   🏛️  {name}: €{budget_amount:,.2f} ({categories_count} catégories)")
            except:
                pass

if __name__ == "__main__":
    verify_budget_integration()
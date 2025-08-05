#!/usr/bin/env python3
"""
Script to process all Belgium budget Excel files:
- Liège ROF Workbook
- Antwerp ROF Workbook  
- Consolidated ROF Templates
"""

import pandas as pd
import json
import sys
import os
from pathlib import Path

def process_station_budget(excel_file_path, station_name):
    """Process a station budget Excel file and extract budget data."""
    
    try:
        # Read all sheets from the Excel file
        excel_data = pd.read_excel(excel_file_path, sheet_name=None)
        
        print(f"\n=== Processing {station_name} Budget ===")
        print(f"Found {len(excel_data)} sheets in {station_name} file:")
        for sheet_name in excel_data.keys():
            print(f"  - {sheet_name}")
        
        # Initialize station budget data structure
        station_budget_data = {
            "level": "local",
            "organization": f"Winners Chapel {station_name}",
            "station": station_name.lower(),
            "year": 2025,
            "currency": "EUR",
            "categories": [],
            "summary": {
                "totalBudget": 0,
                "totalAllocated": 0,
                "totalRemaining": 0,
                "categoriesCount": 0
            }
        }
        
        # Process each sheet
        for sheet_name, df in excel_data.items():
            if df.empty:
                continue
                
            print(f"\nProcessing sheet: {sheet_name}")
            print(f"Shape: {df.shape}")
            
            # Extract budget category data
            category_data = extract_station_budget_category(sheet_name, df, station_name)
            if category_data:
                station_budget_data["categories"].append(category_data)
        
        # Calculate summary
        total_budget = sum(cat.get("totalBudget", 0) for cat in station_budget_data["categories"])
        total_allocated = sum(cat.get("allocated", 0) for cat in station_budget_data["categories"])
        
        station_budget_data["summary"] = {
            "totalBudget": total_budget,
            "totalAllocated": total_allocated,
            "totalRemaining": total_budget - total_allocated,
            "categoriesCount": len(station_budget_data["categories"])
        }
        
        return station_budget_data
        
    except Exception as e:
        print(f"Error processing {station_name} Excel file: {str(e)}")
        return None

def extract_station_budget_category(sheet_name, df, station_name):
    """Extract budget category data from a station DataFrame."""
    
    # Skip sheets that don't contain budget data
    skip_sheets = ['Summary', 'Index', 'Contents', 'Cover', 'Instructions', 'Template']
    if any(skip in sheet_name for skip in skip_sheets):
        return None
    
    budget_items = []
    total_amount = 0
    
    # Look for budget data patterns in the sheet
    for index, row in df.iterrows():
        if pd.isna(row).all():
            continue
        
        # Look for description and amount patterns
        item_desc = ""
        item_amount = 0
        item_justification = ""
        
        # Extract meaningful data from the row
        row_values = [str(val).strip() for val in row if pd.notna(val) and str(val).strip()]
        
        if len(row_values) >= 2:
            # First non-empty value as description
            potential_desc = row_values[0]
            if len(potential_desc) > 3 and potential_desc not in ["Description", "OPERATIONAL EXPENDITURES"]:
                item_desc = potential_desc
                
                # Look for justification in second column
                if len(row_values) > 1:
                    potential_justification = row_values[1]
                    if len(potential_justification) > 5:
                        item_justification = potential_justification
                
                # Look for numeric amounts in remaining columns
                for val in row_values[1:]:
                    try:
                        amount = float(val.replace(',', '').replace('€', '').strip())
                        if amount > 0:
                            item_amount = amount
                            break
                    except (ValueError, TypeError):
                        continue
        
        if item_desc and item_amount > 0:
            budget_items.append({
                "description": item_desc,
                "justification": item_justification,
                "amount": item_amount,
                "approved": True,
                "station": station_name.lower()
            })
            total_amount += item_amount
    
    # Only return category if we found meaningful data
    if budget_items and total_amount > 0:
        return {
            "id": f"{station_name.lower()}_{sheet_name.lower().replace(' ', '_').replace('/', '_')}",
            "name": f"{station_name} - {sheet_name}",
            "level": "local",
            "station": station_name.lower(),
            "totalBudget": total_amount,
            "allocated": 0,  # Initially no allocated amounts
            "remaining": total_amount,
            "items": budget_items,
            "lastUpdated": "2025-01-01"
        }
    
    return None

def process_consolidated_budget(excel_file_path):
    """Process the consolidated Belgium ROF template."""
    
    try:
        # Read all sheets from the consolidated file
        excel_data = pd.read_excel(excel_file_path, sheet_name=None)
        
        print(f"\n=== Processing Consolidated Belgium Budget ===")
        print(f"Found {len(excel_data)} sheets in consolidated file:")
        for sheet_name in excel_data.keys():
            print(f"  - {sheet_name}")
        
        # Initialize consolidated data structure
        consolidated_data = {
            "level": "consolidated",
            "organization": "Winners Chapel Belgium - All Stations",
            "year": 2025,
            "currency": "EUR",
            "stations": [],
            "templates": [],
            "summary": {
                "totalBudget": 0,
                "stationsCount": 0,
                "templatesCount": 0
            }
        }
        
        # Process each sheet as a template or station summary
        for sheet_name, df in excel_data.items():
            if df.empty:
                continue
                
            template_data = extract_template_data(sheet_name, df)
            if template_data:
                consolidated_data["templates"].append(template_data)
        
        consolidated_data["summary"]["templatesCount"] = len(consolidated_data["templates"])
        
        return consolidated_data
        
    except Exception as e:
        print(f"Error processing consolidated Excel file: {str(e)}")
        return None

def extract_template_data(sheet_name, df):
    """Extract template data from consolidated file."""
    
    template_items = []
    
    # Look for template structure and guidelines
    for index, row in df.iterrows():
        if pd.isna(row).all():
            continue
        
        row_text = " ".join([str(val) for val in row if pd.notna(val)])
        
        if len(row_text.strip()) > 10:  # Meaningful content
            template_items.append({
                "content": row_text.strip(),
                "row_index": index
            })
    
    if template_items:
        return {
            "id": f"template_{sheet_name.lower().replace(' ', '_')}",
            "name": f"Template - {sheet_name}",
            "type": "template",
            "items": template_items
        }
    
    return None

def main():
    """Main function to process all Belgium budget files."""
    
    # File paths
    files_to_process = [
        ("attached_assets/2025  LIEGE ROF Workbook Template and Ticklist_1754414839642.xlsx", "Liège"),
        ("attached_assets/2025  ANTWERP ROF Workbook Template and Ticklist_1754414845108.xlsx", "Antwerp"),
        ("attached_assets/2025 CONSOLIDATED ROF TEMPLATES FOR BELGIUM_1754414851820.xlsx", "Consolidated")
    ]
    
    all_results = {}
    
    for file_path, location in files_to_process:
        if not os.path.exists(file_path):
            print(f"Warning: File not found - {file_path}")
            continue
        
        print(f"\nProcessing {location} budget file: {file_path}")
        
        if location == "Consolidated":
            result = process_consolidated_budget(file_path)
            if result:
                output_file = "server/data/consolidated_budget_2025.json"
                os.makedirs(os.path.dirname(output_file), exist_ok=True)
                
                with open(output_file, 'w', encoding='utf-8') as f:
                    json.dump(result, f, indent=2, ensure_ascii=False)
                
                print(f"✅ Consolidated budget data saved to: {output_file}")
        else:
            result = process_station_budget(file_path, location)
            if result:
                output_file = f"server/data/{location.lower()}_budget_2025.json"
                os.makedirs(os.path.dirname(output_file), exist_ok=True)
                
                with open(output_file, 'w', encoding='utf-8') as f:
                    json.dump(result, f, indent=2, ensure_ascii=False)
                
                print(f"✅ {location} budget data saved to: {output_file}")
                print(f"📊 Found {len(result['categories'])} budget categories")
                print(f"💰 Total budget: €{result['summary']['totalBudget']:,.2f}")
        
        all_results[location] = result
    
    # Summary
    print("\n" + "="*60)
    print("📋 INTÉGRATION COMPLÈTE DES BUDGETS BELGIQUE")
    print("="*60)
    
    for location, data in all_results.items():
        if data:
            if location == "Consolidated":
                print(f"📁 {location}: {data['summary']['templatesCount']} templates")
            else:
                print(f"🏛️  {location}: €{data['summary']['totalBudget']:,.2f} ({len(data['categories'])} catégories)")

if __name__ == "__main__":
    main()
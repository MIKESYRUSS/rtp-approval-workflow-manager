#!/usr/bin/env python3
"""
Script to process Belgium National ROF Budget Excel file
and generate budget data for the RTP system.
"""

import pandas as pd
import json
import sys
import os
from pathlib import Path

def process_national_budget(excel_file_path):
    """Process the national budget Excel file and extract budget data."""
    
    try:
        # Read all sheets from the Excel file
        excel_data = pd.read_excel(excel_file_path, sheet_name=None)
        
        print(f"Found {len(excel_data)} sheets in the Excel file:")
        for sheet_name in excel_data.keys():
            print(f"  - {sheet_name}")
        
        # Initialize budget data structure
        national_budget_data = {
            "level": "national",
            "organization": "BOT Belgium",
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
            print(f"Columns: {list(df.columns)}")
            
            # Print first few rows to understand data structure
            print("First 10 rows:")
            for i, row in df.head(10).iterrows():
                print(f"  Row {i}: {row.tolist()}")
            
            # Look for budget-related data in each sheet
            category_data = extract_budget_category(sheet_name, df)
            if category_data:
                national_budget_data["categories"].append(category_data)
        
        # Calculate summary
        total_budget = sum(cat.get("totalBudget", 0) for cat in national_budget_data["categories"])
        total_allocated = sum(cat.get("allocated", 0) for cat in national_budget_data["categories"])
        
        national_budget_data["summary"] = {
            "totalBudget": total_budget,
            "totalAllocated": total_allocated,
            "totalRemaining": total_budget - total_allocated,
            "categoriesCount": len(national_budget_data["categories"])
        }
        
        return national_budget_data
        
    except Exception as e:
        print(f"Error processing Excel file: {str(e)}")
        return None

def extract_budget_category(sheet_name, df):
    """Extract budget category data from a DataFrame."""
    
    # Skip sheets that don't contain budget data
    skip_sheets = ['Summary', 'Index', 'Contents', 'Cover']
    if any(skip in sheet_name for skip in skip_sheets):
        return None
    
    budget_items = []
    total_amount = 0
    
    # For National ROF Budget sheet, look for specific patterns
    if "National ROF" in sheet_name:
        # Try to find units/departments and their budget allocations
        for index, row in df.iterrows():
            if pd.isna(row).all():
                continue
            
            # Look for unit names in the second column
            unit_name = ""
            budget_amount = 0
            
            if len(row) >= 2 and pd.notna(row.iloc[1]):
                potential_unit = str(row.iloc[1]).strip()
                if potential_unit and potential_unit not in ["PLEASE SELECT UNIT OR COMMITTEE", ""]:
                    unit_name = potential_unit
            
            # Look for budget amounts in subsequent columns
            for col_idx in range(2, len(row)):
                if pd.notna(row.iloc[col_idx]):
                    try:
                        amount = float(row.iloc[col_idx])
                        if amount > 0:
                            budget_amount = amount
                            break
                    except (ValueError, TypeError):
                        continue
            
            if unit_name and budget_amount > 0:
                budget_items.append({
                    "description": unit_name,
                    "amount": budget_amount,
                    "approved": True,
                    "unit": unit_name
                })
                total_amount += budget_amount
    
    # For Bookshop ROF sheet
    elif "BOOKSHOP" in sheet_name:
        for index, row in df.iterrows():
            if pd.isna(row).all():
                continue
                
            item_desc = ""
            item_amount = 0
            
            # Look for bookshop items
            if len(row) >= 2 and pd.notna(row.iloc[1]):
                potential_item = str(row.iloc[1]).strip()
                if potential_item and potential_item not in ["PLEASE SELECT UNIT OR COMMITTEE", ""]:
                    item_desc = f"Bookshop - {potential_item}"
            
            # Look for amounts
            for col_idx in range(2, len(row)):
                if pd.notna(row.iloc[col_idx]):
                    try:
                        amount = float(row.iloc[col_idx])
                        if amount > 0:
                            item_amount = amount
                            break
                    except (ValueError, TypeError):
                        continue
            
            if item_desc and item_amount > 0:
                budget_items.append({
                    "description": item_desc,
                    "amount": item_amount,
                    "approved": True
                })
                total_amount += item_amount
    
    # If no specific patterns found, try generic extraction
    if not budget_items:
        for index, row in df.iterrows():
            if pd.isna(row).all() or index < 2:
                continue
            
            # Look for any meaningful text and numeric values
            text_values = []
            numeric_values = []
            
            for val in row:
                if pd.notna(val):
                    try:
                        num_val = float(val)
                        if num_val > 0:
                            numeric_values.append(num_val)
                    except (ValueError, TypeError):
                        text_val = str(val).strip()
                        if text_val and len(text_val) > 1:
                            text_values.append(text_val)
            
            if text_values and numeric_values:
                budget_items.append({
                    "description": " - ".join(text_values),
                    "amount": max(numeric_values),
                    "approved": True
                })
                total_amount += max(numeric_values)
    
    # Only return category if we found meaningful data
    if budget_items and total_amount > 0:
        return {
            "id": f"national_{sheet_name.lower().replace(' ', '_').replace('/', '_')}",
            "name": f"National - {sheet_name}",
            "level": "national",
            "totalBudget": total_amount,
            "allocated": 0,  # Initially no allocated amounts
            "remaining": total_amount,
            "items": budget_items,
            "lastUpdated": "2025-01-01"
        }
    
    return None

def main():
    """Main function to process the national budget file."""
    
    # Path to the uploaded Excel file
    excel_file = "attached_assets/2025 BELGIUM National ROF Budget._1754412138182.xlsx"
    
    if not os.path.exists(excel_file):
        print(f"Error: Excel file not found at {excel_file}")
        sys.exit(1)
    
    print(f"Processing national budget file: {excel_file}")
    
    # Process the Excel file
    national_data = process_national_budget(excel_file)
    
    if national_data:
        # Save to JSON file
        output_file = "server/data/national_budget_2025.json"
        os.makedirs(os.path.dirname(output_file), exist_ok=True)
        
        with open(output_file, 'w', encoding='utf-8') as f:
            json.dump(national_data, f, indent=2, ensure_ascii=False)
        
        print(f"\n✅ National budget data saved to: {output_file}")
        print(f"📊 Found {len(national_data['categories'])} budget categories")
        print(f"💰 Total budget: €{national_data['summary']['totalBudget']:,.2f}")
        
        # Print summary
        print("\n📋 Budget Categories:")
        for category in national_data['categories']:
            print(f"  - {category['name']}: €{category['totalBudget']:,.2f} ({len(category['items'])} items)")
    
    else:
        print("❌ Failed to process national budget data")
        sys.exit(1)

if __name__ == "__main__":
    main()
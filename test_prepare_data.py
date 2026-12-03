"""Checks parsing and cleaning using test-only fictitious records.
These records are NOT included in the website or its published catalog.
Run: python3 -m unittest discover -s tests -v
"""
import tempfile
import unittest
from pathlib import Path

import pandas as pd

from scripts.prepare_data import ingredients_from_text, produce_catalog


class CatalogTests(unittest.TestCase):
    def test_parsing_simple_and_literal_list(self):
        self.assertEqual(ingredients_from_text("Water, Glycerin, Citric Acid"), ["water", "glycerin", "citric acid"])
        self.assertEqual(ingredients_from_text("['Water', 'Glycerin', 'Water']"), ["water", "glycerin"])

    def test_filters_and_flags(self):
        data = pd.DataFrame([
            {"Name": "Test A", "Brand": "Alpha", "Label": "Cleanser", "Price": 20,
             "Rank": 4.7, "Ingredients": "Water, Glycerin, Citric Acid", "Sensitive": 1},
            {"Name": "Test B", "Brand": "Beta", "Label": "Cleanser", "Price": 0,
             "Rank": 4, "Ingredients": "Water, Glycerin, Citric Acid", "Sensitive": 0},
            {"Name": "Test C", "Brand": "Beta", "Label": "Cleanser", "Price": 30,
             "Rank": 4, "Ingredients": "Visit for ingredients, Glycerin, Citric Acid", "Sensitive": 0},
        ])
        with tempfile.TemporaryDirectory() as temp:
            csv_path = Path(temp) / "test.csv"
            data.to_csv(csv_path, index=False)
            catalog = produce_catalog(csv_path)
        self.assertEqual(len(catalog["products"]), 1)
        self.assertEqual(catalog["products"][0]["skinTypes"], ["Sensitive"])
        self.assertEqual(catalog["omitted"]["invalid_price"], 1)
        self.assertEqual(catalog["omitted"]["incomplete_ingredient_note"], 1)


if __name__ == "__main__":
    unittest.main()

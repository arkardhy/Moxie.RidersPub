import React, { useState } from 'react';
import { Book, Search } from 'lucide-react';

interface Recipe {
  name: string;
  ingredients: { name: string; quantity: number }[];
  effect?: string;
}

const recipes: Record<string, Recipe> = {
  'Mocktail': {
    name: 'Mocktail',
    ingredients: [
      { name: 'Watermelon', quantity: 5 },
      { name: 'Mineral Water', quantity: 5 }
    ]
  },
  'Beyond Burger': {
    name: 'Beyond Burger',
    ingredients: [
      { name: 'Onion', quantity: 5 },
      { name: 'Tomato', quantity: 5 },
      { name: 'Chicken Package', quantity: 5 }
    ]
  },
  'Kombucha': {
    name: 'Kombucha',
    ingredients: [
      { name: 'Mineral Water', quantity: 5 },
      { name: 'Tea', quantity: 5 }
    ]
  },
  'Spicy Burrito': {
    name: 'Spicy Burrito',
    ingredients: [
      { name: 'Onion', quantity: 5 },
      { name: 'Potato', quantity: 5 },
      { name: 'Carrot', quantity: 5 },
      { name: 'Tomato', quantity: 5 },
      { name: 'Salmon', quantity: 5 }
    ]
  },
  'Hennessy': {
    name: 'Hennessy',
    ingredients: [
      { name: 'Watermelon', quantity: 5 },
      { name: 'Mineral Water', quantity: 5 }
    ],
    effect: 'Reduces stress by 30%'
  },
  'Tequila': {
    name: 'Tequila',
    ingredients: [
      { name: 'Watermelon', quantity: 5 },
      { name: 'Mineral Water', quantity: 5 }
    ],
    effect: 'Reduces stress by 15%'
  },
  'Tonic': {
    name: 'Tonic',
    ingredients: [
      { name: 'Watermelon', quantity: 5 },
      { name: 'Mineral Water', quantity: 5 },
      { name: 'Tea', quantity: 5 }
    ],
    effect: 'Headache relief'
  },
  'Lava Choco': {
    name: 'Lava Choco',
    ingredients: [
      { name: 'Tomato', quantity: 5 },
      { name: 'Carrot', quantity: 5 },
      { name: 'Wheat', quantity: 5 }
    ]
  },
  'Milk Shake Strawberry': {
    name: 'Milk Shake Strawberry',
    ingredients: [
      { name: 'Watermelon', quantity: 5 },
      { name: 'Mineral Water', quantity: 5 }
    ]
  }
};

export const RecipeManagement: React.FC = () => {
  const [searchTerm, setSearchTerm] = useState('');

  const filteredRecipes = Object.values(recipes).filter(recipe =>
    recipe.name.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="bg-white rounded-lg shadow p-6">
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-xl font-bold flex items-center gap-2">
          <Book className="w-6 h-6" />
          Recipe Book
        </h2>
        <div className="relative">
          <Search className="w-5 h-5 absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" />
          <input
            type="text"
            placeholder="Search recipes..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="pl-10 pr-4 py-2 rounded-lg border border-gray-300 focus:border-green-500 focus:ring-green-500"
          />
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {filteredRecipes.map((recipe) => (
          <div key={recipe.name} className="bg-white border rounded-lg p-4 shadow-sm">
            <h3 className="font-semibold text-lg mb-2">{recipe.name}</h3>
            {recipe.effect && (
              <p className="text-sm text-green-600 mb-3">{recipe.effect}</p>
            )}
            <div className="space-y-2">
              <p className="text-sm font-medium text-gray-700">Ingredients needed:</p>
              <ul className="list-disc list-inside text-sm text-gray-600 space-y-1">
                {recipe.ingredients.map((ingredient, index) => (
                  <li key={index}>
                    {ingredient.quantity} {ingredient.name}
                  </li>
                ))}
              </ul>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
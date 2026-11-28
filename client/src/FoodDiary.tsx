import { useEffect, useState } from 'react'
import { apiRequest } from './clerk.ts'
import type { ClerkInstance } from './clerk.ts'

interface Food { id: number; name: string; calories: number }
interface Entry { id: number; name: string; grams: number; meal: string; calories: number }

export default function FoodDiary({ clerk, date }: { clerk: ClerkInstance; date: string }) {
  const [entries, setEntries] = useState<Entry[]>([])
  const [results, setResults] = useState<Food[]>([])
  const [query, setQuery] = useState('')
  const [grams, setGrams] = useState('100')
  const [meal, setMeal] = useState('breakfast')
  const [refresh, setRefresh] = useState(0)

  useEffect(() => {apiRequest<Entry[]>(clerk, `/log?date=${date}`).then(setEntries)}, [clerk, date, refresh])

  async function search() {
    setResults(await apiRequest<Food[]>(clerk, `/foods/saved?q=${encodeURIComponent(query)}`))
  }

  async function add(food: Food) {
    await apiRequest(clerk, '/log', {
      method: 'POST',
      body: { food_id: food.id, grams: Number(grams), meal, logged_on: date },
    })
    setRefresh(refresh + 1)
  }

  async function remove(id: number) {
    await apiRequest(clerk, `/log/${id}`, { method: 'DELETE' })
    setRefresh(refresh + 1)
  }

  const total = entries.reduce((sum, entry) => sum + entry.calories, 0)

  return (
    <div className="detail-grid">
      <section className="panel">
        <h3>Add food</h3>
        <input placeholder="Search foods" value={query} onChange={(e) => setQuery(e.target.value)} />
        <button onClick={() => void search()}>Search</button>
        <div>
          <input type="number" value={grams} onChange={(e) => setGrams(e.target.value)} /> grams
          <select value={meal} onChange={(e) => setMeal(e.target.value)}>
            <option value="breakfast">Breakfast</option>
            <option value="lunch">Lunch</option>
            <option value="dinner">Dinner</option>
            <option value="snack">Snack</option>
          </select>
        </div>
        <ul>
          {results.map((food) => (
            <li key={food.id}>
              {food.name} ({Math.round(food.calories)} kcal / 100 g)
              <button onClick={() => void add(food)}>Add</button>
            </li>
          ))}
        </ul>
      </section>

      <section className="panel">
        <h3>Today's food diary</h3>
        <ul>
          {entries.map((entry) => (
            <li key={entry.id}>
              {entry.name}: {entry.grams} g, {entry.meal}, {Math.round(entry.calories)} kcal
              <button onClick={() => void remove(entry.id)}>Remove</button>
            </li>
          ))}
        </ul>
        <p>Total: {Math.round(total)} kcal</p>
      </section>
    </div>
  )
}
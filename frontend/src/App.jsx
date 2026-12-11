import { useEffect, useState } from "react";
import "./App.css";

const API_URL = import.meta.env.VITE_API_URL || "/api/expenses";

function App() {
  const [expenses, setExpenses] = useState([]);
  const [totalAmount, setTotalAmount] = useState(0);
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(true);

  const [formData, setFormData] = useState({
    title: "",
    amount: "",
    category: "",
    date: ""
  });

  const fetchExpenses = async () => {
    try {
      const response = await fetch(API_URL);

      if (!response.ok) {
        throw new Error("Expenses load nahi hue");
      }

      const data = await response.json();
      setExpenses(data);
    } catch (error) {
      setMessage(error.message);
    }
  };

  const fetchTotal = async () => {
    try {
      const response = await fetch(`${API_URL}/summary/total`);

      if (!response.ok) {
        throw new Error("Total load nahi hua");
      }

      const data = await response.json();
      setTotalAmount(data.totalAmount);
    } catch (error) {
      setMessage(error.message);
    }
  };

  const loadData = async () => {
    setLoading(true);

    await Promise.all([
      fetchExpenses(),
      fetchTotal()
    ]);

    setLoading(false);
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleChange = (event) => {
    const { name, value } = event.target;

    setFormData((previousData) => {
      return {
        ...previousData,
        [name]: value
      };
    });
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setMessage("");

    const expenseData = {
      title: formData.title,
      amount: Number(formData.amount),
      category: formData.category
    };

    if (formData.date) {
      expenseData.date = formData.date;
    }

    try {
      const response = await fetch(API_URL, {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify(expenseData)
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Expense add nahi hua");
      }

      setFormData({
        title: "",
        amount: "",
        category: "",
        date: ""
      });

      setMessage("Expense added successfully");

      await loadData();
    } catch (error) {
      setMessage(error.message);
    }
  };

  const deleteExpense = async (id) => {
    const shouldDelete = window.confirm(
      "Kya aap is expense ko delete karna chahte hain?"
    );

    if (!shouldDelete) {
      return;
    }

    try {
      const response = await fetch(`${API_URL}/${id}`, {
        method: "DELETE"
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Expense delete nahi hua");
      }

      setMessage("Expense deleted successfully");

      await loadData();
    } catch (error) {
      setMessage(error.message);
    }
  };

  return (
  <main className="page">
    <div className="orb orb-one" />
    <div className="orb orb-two" />
    <div className="orb orb-three" />

    <div className="container">
      <header className="header">
        <div className="brand-mark">₹</div>

        <div>
          <p className="eyebrow">Personal finance dashboard</p>
          <h1>Expense Tracker</h1>
          <p>Track your spending. Stay in control.</p>
        </div>
      </header>

      <section className="summary-card">
        <div className="summary-copy">
          <span className="summary-label">Total expenses</span>
          <strong>₹{Number(totalAmount).toLocaleString("en-IN")}</strong>
          <p>All recorded spending so far</p>
        </div>

        <div className="summary-icon" aria-hidden="true">
          ↗
        </div>
      </section>

      <section className="panel add-expense-panel">
        <div className="panel-title">
          <div>
            <p className="panel-kicker">New entry</p>
            <h2>Add an expense</h2>
          </div>
          <span className="panel-icon" aria-hidden="true">+</span>
        </div>

        <form className="expense-form" onSubmit={handleSubmit}>
          <div className="field">
            <label htmlFor="title">Expense name</label>
            <input
              id="title"
              name="title"
              type="text"
              placeholder="For example: Pizza"
              value={formData.title}
              onChange={handleChange}
              required
            />
          </div>

          <div className="field">
            <label htmlFor="amount">Amount</label>
            <div className="amount-input">
              <span>₹</span>
              <input
                id="amount"
                name="amount"
                type="number"
                placeholder="350"
                min="1"
                step="0.01"
                value={formData.amount}
                onChange={handleChange}
                required
              />
            </div>
          </div>

          <div className="field">
            <label htmlFor="category">Category</label>
            <select
              id="category"
              name="category"
              value={formData.category}
              onChange={handleChange}
              required
            >
              <option value="">Select category</option>
              <option value="food">Food</option>
              <option value="travel">Travel</option>
              <option value="shopping">Shopping</option>
              <option value="bills">Bills</option>
              <option value="health">Health</option>
              <option value="other">Other</option>
            </select>
          </div>

          <div className="field">
            <label htmlFor="date">Date</label>
            <input
              id="date"
              name="date"
              type="date"
              value={formData.date}
              onChange={handleChange}
            />
          </div>

          <button className="add-button" type="submit">
            <span>Add expense</span>
            <span aria-hidden="true">→</span>
          </button>
        </form>

        {message && (
          <p className="message" role="status">
            {message}
          </p>
        )}
      </section>

      <section className="panel expenses-panel">
        <div className="section-heading">
          <div>
            <p className="panel-kicker">Your history</p>
            <h2>Recent expenses</h2>
          </div>
          <span className="record-count">{expenses.length} records</span>
        </div>

        {loading ? (
          <p className="empty-message">Loading your expenses...</p>
        ) : expenses.length === 0 ? (
          <div className="empty-state">
            <span aria-hidden="true">✦</span>
            <h3>No expenses yet</h3>
            <p>Add your first expense above to start tracking.</p>
          </div>
        ) : (
          <div className="expense-list">
            {expenses.map((expense) => (
              <article className="expense-card" key={expense._id}>
                <div className="expense-avatar">
                  {expense.title.charAt(0).toUpperCase()}
                </div>

                <div className="expense-details">
                  <h3>{expense.title}</h3>
                  <div className="expense-meta">
                    <span className={`category category-${expense.category}`}>
                      {expense.category}
                    </span>
                    <span>
                      {new Date(expense.date).toLocaleDateString("en-IN")}
                    </span>
                  </div>
                </div>

                <div className="expense-actions">
                  <strong>
                    ₹{Number(expense.amount).toLocaleString("en-IN")}
                  </strong>

                  <button
                    type="button"
                    onClick={() => deleteExpense(expense._id)}
                    aria-label={`Delete ${expense.title}`}
                  >
                    <span aria-hidden="true">×</span>
                  </button>
                </div>
              </article>
            ))}
          </div>
        )}
      </section>
    </div>
  </main>
);
}

export default App;
import { useEffect, useState } from "react";

const initialForm = {
  studentName: "",
  courseName: "",
  rating: "",
  comments: "",
};

function validateForm(data) {
  const errors = [];

  if (!data.studentName.trim()) {
    errors.push("Student name is required.");
  }

  if (!data.courseName.trim()) {
    errors.push("Course name is required.");
  }

  const rating = Number(data.rating);
  if (!Number.isInteger(rating) || rating < 1 || rating > 5) {
    errors.push("Rating must be between 1 and 5.");
  }

  if (!data.comments.trim()) {
    errors.push("Comments are required.");
  }

  return errors;
}

function App() {
  const [form, setForm] = useState(initialForm);
  const [feedbackItems, setFeedbackItems] = useState([]);
  const [formError, setFormError] = useState("");
  const [formSuccess, setFormSuccess] = useState("");
  const [listMessage, setListMessage] = useState({ type: "", text: "" });
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isLoading, setIsLoading] = useState(true);

  async function loadFeedback() {
    setIsLoading(true);

    try {
      const response = await fetch("/feedback");
      if (!response.ok) {
        throw new Error("Unable to load feedback.");
      }

      const items = await response.json();
      setFeedbackItems(items);
    } catch (error) {
      setListMessage({ type: "error", text: error.message });
    } finally {
      setIsLoading(false);
    }
  }

  useEffect(() => {
    loadFeedback();
  }, []);

  function handleChange(event) {
    const { name, value } = event.target;
    setForm((current) => ({
      ...current,
      [name]: value,
    }));
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setFormError("");
    setFormSuccess("");

    const validationErrors = validateForm(form);
    if (validationErrors.length > 0) {
      setFormError(validationErrors.join(" "));
      return;
    }

    setIsSubmitting(true);

    try {
      const response = await fetch("/feedback", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          ...form,
          rating: Number(form.rating),
        }),
      });

      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.errors?.join(" ") || data.message || "Failed to submit feedback.");
      }

      setFormSuccess(data.message);
      setForm(initialForm);
      setListMessage({ type: "", text: "" });
      await loadFeedback();
    } catch (error) {
      setFormError(error.message);
    } finally {
      setIsSubmitting(false);
    }
  }

  async function handleDelete(id) {
    setListMessage({ type: "", text: "" });

    try {
      const response = await fetch(`/feedback/${id}`, {
        method: "DELETE",
      });

      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.message || "Failed to delete feedback.");
      }

      await loadFeedback();
      setListMessage({ type: "success", text: data.message });
    } catch (error) {
      setListMessage({ type: "error", text: error.message });
    }
  }

  return (
    <main className="page-shell">
      <section className="hero">
        <p className="eyebrow">Experiment 06</p>
        <h1>Student Feedback System</h1>
        <p className="hero-copy">
          A React-based feedback portal that sends student responses to an Express API and stores
          them in MongoDB.
        </p>
      </section>

      <section className="grid">
        <section className="panel">
          <div className="panel-head">
            <h2>Submit Feedback</h2>
            <p>Enter all details carefully before posting.</p>
          </div>

          <form onSubmit={handleSubmit} noValidate>
            <label>
              Student Name
              <input
                name="studentName"
                type="text"
                placeholder="Enter student name"
                value={form.studentName}
                onChange={handleChange}
              />
            </label>

            <label>
              Course Name
              <input
                name="courseName"
                type="text"
                placeholder="Enter course name"
                value={form.courseName}
                onChange={handleChange}
              />
            </label>

            <label>
              Rating
              <select name="rating" value={form.rating} onChange={handleChange}>
                <option value="">Select rating</option>
                <option value="1">1 - Poor</option>
                <option value="2">2 - Fair</option>
                <option value="3">3 - Good</option>
                <option value="4">4 - Very Good</option>
                <option value="5">5 - Excellent</option>
              </select>
            </label>

            <label>
              Comments
              <textarea
                name="comments"
                rows="5"
                placeholder="Write your feedback here"
                value={form.comments}
                onChange={handleChange}
              />
            </label>

            {formError ? <div className="message error">{formError}</div> : null}
            {formSuccess ? <div className="message success">{formSuccess}</div> : null}

            <button type="submit" disabled={isSubmitting}>
              {isSubmitting ? "Submitting..." : "Submit Feedback"}
            </button>
          </form>
        </section>

        <section className="panel">
          <div className="panel-head">
            <h2>Feedback List</h2>
            <p>All submitted feedback appears below with delete support.</p>
          </div>

          {listMessage.text ? (
            <div className={`message ${listMessage.type}`}>{listMessage.text}</div>
          ) : null}

          <div className="feedback-list">
            {isLoading ? <div className="empty-state">Loading feedback...</div> : null}

            {!isLoading && feedbackItems.length === 0 ? (
              <div className="empty-state">No feedback submitted yet.</div>
            ) : null}

            {!isLoading
              ? feedbackItems.map((item) => (
                  <article className="feedback-card" key={item._id}>
                    <h3>
                      {item.studentName} | {item.courseName}
                    </h3>
                    <p className="meta">
                      Rating: {item.rating}/5 | Submitted: {new Date(item.createdAt).toLocaleString()}
                    </p>
                    <p>{item.comments}</p>
                    <button type="button" onClick={() => handleDelete(item._id)}>
                      Delete Feedback
                    </button>
                  </article>
                ))
              : null}
          </div>
        </section>
      </section>
    </main>
  );
}

export default App;

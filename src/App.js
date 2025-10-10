import React, { useState, useEffect } from "react";
import { v4 as uuidv4 } from "uuid";

// Questions (can later come from DB)
const questions = [
  {
    id: 1,
    text: "How satisfied are you with our products?",
    type: "rating",
    scale: 5,
  },
  {
    id: 2,
    text: "How fair are the prices compared to similar retailers?",
    type: "rating",
    scale: 5,
  },
  {
    id: 3,
    text: "How satisfied are you with the value for money of your purchase?",
    type: "rating",
    scale: 5,
  },
  {
    id: 4,
    text: "On a scale of 1-10 how would you recommend us to your friends and family?",
    type: "rating",
    scale: 10,
  },
  { id: 5, text: "What could we do to improve our service?", type: "text" },
];

function App() {
  const [started, setStarted] = useState(false);
  const [sessionId, setSessionId] = useState(null);

  useEffect(() => {
    if (started) {
      const id = uuidv4();
      setSessionId(id);
      localStorage.setItem("currentSession", id);
      localStorage.setItem(id, JSON.stringify([]));
    }
  }, [started]);

  return (
    <div className="h-screen flex items-center justify-center bg-gradient-to-br from-blue-100 to-purple-200 p-4">
      {!started ? (
        <WelcomeScreen onStart={() => setStarted(true)} />
      ) : (
        <Survey sessionId={sessionId} />
      )}
    </div>
  );
}

// Welcome screen
function WelcomeScreen({ onStart }) {
  return (
    <div className="bg-white shadow-lg rounded-2xl p-10 text-center max-w-md w-full">
      <h1 className="text-3xl font-bold text-gray-800 mb-6">
        Welcome to our Customer Survey
      </h1>
      <button
        onClick={onStart}
        className="px-6 py-3 bg-blue-600 text-white font-semibold rounded-lg hover:bg-blue-700 transition"
      >
        Start Survey
      </button>
    </div>
  );
}

// Survey screen
function Survey({ sessionId }) {
  const [current, setCurrent] = useState(0);
  const [answers, setAnswers] = useState({});
  const [finished, setFinished] = useState(false);

  const saveAnswer = (questionId, answer) => {
    const updated = { ...answers, [questionId]: answer };
    setAnswers(updated);

    const sessionData = JSON.parse(localStorage.getItem(sessionId)) || [];
    const filtered = sessionData.filter((a) => a.questionId !== questionId);
    filtered.push({ questionId, answer });
    localStorage.setItem(sessionId, JSON.stringify(filtered));
  };

  const handleNext = () => {
    if (current < questions.length - 1) {
      setCurrent(current + 1);
    } else {
      setFinished(true);
    }
  };

  const handlePrev = () => {
    if (current > 0) setCurrent(current - 1);
  };

  if (finished) return <ThankYou />;

  const question = questions[current];

  return (
    <div className="bg-white shadow-lg rounded-2xl p-8 w-full max-w-xl text-center">
      <h2 className="text-lg font-semibold text-gray-600 mb-2">
        Question {current + 1}/{questions.length}
      </h2>
      <Question
        data={question}
        value={answers[question.id] || ""}
        onChange={(val) => saveAnswer(question.id, val)}
      />

      {/* Buttons */}
      <div className="flex justify-between mt-8">
        <button
          onClick={handlePrev}
          disabled={current === 0}
          className={`px-5 py-2 rounded-lg border ${
            current === 0
              ? "bg-gray-200 text-gray-400 cursor-not-allowed"
              : "bg-gray-100 hover:bg-gray-200 text-gray-700"
          }`}
        >
          Previous
        </button>

        <button
          onClick={handleNext}
          className="px-5 py-2 rounded-lg bg-blue-600 text-white font-medium hover:bg-blue-700 transition"
        >
          {current === questions.length - 1 ? "Finish" : "Next"}
        </button>
      </div>
    </div>
  );
}

// Question renderer
function Question({ data, value, onChange }) {
  if (data.type === "rating") {
    return (
      <div>
        <p className="text-xl font-medium text-gray-800 mb-4">{data.text}</p>
        <div className="flex flex-wrap justify-center gap-3">
          {[...Array(data.scale)].map((_, i) => (
            <button
              key={i}
              className={`w-12 h-12 rounded-full border text-lg font-semibold ${
                value === i + 1
                  ? "bg-blue-600 text-white"
                  : "bg-gray-100 hover:bg-gray-200 text-gray-800"
              }`}
              onClick={() => onChange(i + 1)}
            >
              {i + 1}
            </button>
          ))}
        </div>
      </div>
    );
  }
  if (data.type === "text") {
    return (
      <div>
        <p className="text-xl font-medium text-gray-800 mb-4">{data.text}</p>
        <textarea
          value={value}
          onChange={(e) => onChange(e.target.value)}
          rows="4"
          className="w-full border rounded-lg p-3 focus:ring-2 focus:ring-blue-400 focus:outline-none"
          placeholder="Type your feedback here..."
        />
      </div>
    );
  }
  return null;
}

// Thank you screen
function ThankYou() {
  return (
    <div className="bg-white shadow-lg rounded-2xl p-10 text-center max-w-md w-full">
      <h1 className="text-3xl font-bold text-green-600 mb-4">
        🎉 Thank You!
      </h1>
      <p className="text-gray-700">Your feedback has been recorded.</p>
    </div>
  );
}

export default App;

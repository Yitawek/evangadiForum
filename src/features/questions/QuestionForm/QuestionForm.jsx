// src/components/questions/QuestionForm/QuestionForm.jsx
import React, { useState, useEffect } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import {
  createQuestion,
  updateQuestion,
} from "../../../services/firebaseService";
import { useAuth } from "../../../context/AuthContext";
import classes from "./QuestionForm.module.css";

const QuestionForm = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  // Form state
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [file, setFile] = useState(null);
  const [loading, setLoading] = useState(false);

  // Edit mode
  const isEdit = location?.state?.edit === true;
  const editQuestion = location?.state?.question || null;

  // Populate form in edit mode
  useEffect(() => {
    if (isEdit && editQuestion) {
      setTitle(editQuestion.title || "");
      setDescription(editQuestion.description || "");
    }
  }, [isEdit, editQuestion]);

  // Handle form submission
  const handleSubmit = async (e) => {
    e.preventDefault();

    // Basic validation
    if (!title.trim() || !description.trim()) {
      alert("Please provide both title and description.");
      return;
    }

    if (!user) {
      alert("You must be logged in to post a question.");
      return;
    }

    setLoading(true);

    try {
      if (isEdit && editQuestion) {
        // Update existing question
        const questionId = editQuestion.id || editQuestion.questionId;
        await updateQuestion(questionId, { title, description }, file);
        alert("Question updated successfully!");
        navigate(`/questions/${questionId}`);
        return;
      }

      // Create new question
      const newQuestionId = await createQuestion({
        title,
        description,
        category: "General",
        file,
      });
      alert("Question posted successfully!");
      navigate(`/questions/${newQuestionId}`);
    } catch (error) {
      console.error("Error submitting question:", error);
      alert(error.message || "An unexpected error occurred.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className={classes.formBox}>
      <form onSubmit={handleSubmit} className={classes.form}>
        {/* Title Input */}
        <input
          type="text"
          placeholder="Title"
          className={classes.titleInput}
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          required
        />

        {/* Description Input */}
        <textarea
          placeholder="Question Description..."
          className={classes.descInput}
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          required
        />

        {/* File Upload */}
        <input
          type="file"
          onChange={(e) => setFile(e.target.files[0])}
          accept=".jpg,.png,.pdf,.docx"
        />

        {/* Submit Button */}
        <button type="submit" className={classes.postBtn} disabled={loading}>
          {loading
            ? isEdit
              ? "Updating..."
              : "Posting..."
            : isEdit
              ? "Update Question"
              : "Post Your Question"}
        </button>
      </form>

      {/* Optional file preview */}
      {file && (
        <div className={classes.filePreview}>
          <p>Selected file: {file.name}</p>
        </div>
      )}
    </div>
  );
};

export default QuestionForm;

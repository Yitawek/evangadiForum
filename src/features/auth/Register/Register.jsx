import React, { useState } from "react";
import classes from "./Register.module.css";
import { useNavigate } from "react-router-dom";
import Loader from "../../../components/Loader/Loader";
import { createUserWithEmailAndPassword } from "firebase/auth";
import { doc, setDoc, serverTimestamp } from "firebase/firestore";
import { auth, db } from "../../../utilis/firebase";

const Register = ({ onSuccess }) => {
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    username: "",
    firstname: "",
    lastname: "",
    email: "",
    password: "",
  });

  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      // 1. Create Firebase Auth user
      const userCredential = await createUserWithEmailAndPassword(
        auth,
        formData.email,
        formData.password,
      );

      const user = userCredential.user;

      // 2. Store extra user data in Firestore
      await setDoc(doc(db, "users", user.uid), {
        username: formData.username,
        firstname: formData.firstname,
        lastname: formData.lastname,
        email: formData.email,
        createdAt: serverTimestamp(),
      });

      // 3. Success handling
      setLoading(false);
      setSuccess(true);

      setTimeout(() => {
        if (onSuccess) {
          onSuccess();
        } else {
          navigate("/login");
        }
      }, 1500);
    } catch (err) {
      setLoading(false);
      setError(err.message);
    }
  };

  return (
    <div className={classes.form_wrapper}>
      {error && <p className={classes.error_msg}>{error}</p>}

      <form onSubmit={handleSubmit} className={classes.form}>
        <input
          type="email"
          name="email"
          placeholder="Email"
          onChange={handleChange}
          required
          disabled={loading || success}
        />

        <div className={classes.name_row}>
          <input
            type="text"
            name="firstname"
            placeholder="First Name"
            onChange={handleChange}
            required
            disabled={loading || success}
          />
          <input
            type="text"
            name="lastname"
            placeholder="Last Name"
            onChange={handleChange}
            required
            disabled={loading || success}
          />
        </div>

        <input
          type="text"
          name="username"
          placeholder="User Name"
          onChange={handleChange}
          required
          disabled={loading || success}
        />

        <input
          type="password"
          name="password"
          placeholder="Password"
          onChange={handleChange}
          required
          disabled={loading || success}
        />

        <button
          type="submit"
          className={classes.blue_btn}
          disabled={loading || success}
        >
          {loading ? (
            <div
              style={{
                display: "flex",
                alignItems: "center",
                gap: "10px",
                justifyContent: "center",
                height: "10px",
              }}
            >
              <Loader size={5} /> <span>Joining...</span>
            </div>
          ) : success ? (
            "Joined!"
          ) : (
            "Agree and Join"
          )}
        </button>

        {success && (
          <div className={classes.success_message_bottom}>
            <p>
              Welcome to the community, <strong>{formData.username}</strong>.
            </p>
            <small>Account Created! Redirecting to login...</small>
          </div>
        )}
      </form>
    </div>
  );
};

export default Register;

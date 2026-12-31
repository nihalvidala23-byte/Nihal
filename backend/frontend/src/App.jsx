
import React, { useState } from "react";
import axios from "axios";
import "./App.css";

const API = `${import.meta.env.VITE_API_URL}/api`;

function App() {
    const [username, setUsername] = useState("");
    const [password, setPassword] = useState("");
    const [token, setToken] = useState(
        localStorage.getItem("token") || ""
    );

    const [students, setStudents] = useState([]);
    const [name, setName] = useState("");
    const [course, setCourse] = useState("");
    const [message, setMessage] = useState("");
    const [popup, setPopup] = useState("");
    const [popupType, setPopupType] = useState("");

    // Login
    const handleLogin = async (e) => {
        e.preventDefault();

        try {
            const response = await axios.post(
                `${API}/login`,
                { username, password }
            );

            const receivedToken = response.data.token;

            localStorage.setItem("token", receivedToken);
            setToken(receivedToken);
            setMessage("Login successful!");

            await fetchStudents(receivedToken);

        } catch (error) {
            setMessage(
                error.response?.data?.message || "Login failed"
            );
        }
    };

    // Fetch Students
    const fetchStudents = async (jwtToken = token) => {
        try {
            const response = await axios.get(
                `${API}/students`,
                {
                    headers: {
                        Authorization: `Bearer ${jwtToken}`
                    }
                }
            );

            setStudents(response.data.students);

        } catch (error) {
            setMessage(
                error.response?.data?.message ||
                "Unable to fetch students"
            );
        }
    };

    // Add Student and Prevent Duplicates
    const addStudent = async (e) => {
    e.preventDefault();

    const duplicate = students.some(
        student =>
            student.name.trim().toLowerCase() ===
            name.trim().toLowerCase() &&
            student.course.trim().toLowerCase() ===
            course.trim().toLowerCase()
    );

    if (duplicate) {
        setPopupType("error");
        setPopup("You cannot add the same student!");
        return;
    }

    try {
        await axios.post(
            `${API}/students`,
            { name, course },
            {
                headers: {
                    Authorization: `Bearer ${token}`
                }
            }
        );

        setName("");
        setCourse("");

        setPopupType("success");
        setPopup("Student added successfully!");

        await fetchStudents();

    } catch (error) {
        setPopupType("error");
        setPopup(
            error.response?.data?.message ||
            "Unable to add student"
        );
    }
};

    // Delete Student
    const deleteStudent = async (id) => {
        try {
            await axios.delete(
                `${API}/students/${id}`,
                {
                    headers: {
                        Authorization: `Bearer ${token}`
                    }
                }
            );

            await fetchStudents();
            setMessage("Student deleted successfully!");

        } catch (error) {
            setMessage(
                error.response?.data?.message || "Delete failed"
            );
        }
    };

    // Logout
    const logout = () => {
        localStorage.removeItem("token");
        setToken("");
        setStudents([]);
        setMessage("Logged out successfully");
        setPopup("");
    };

    return (
        <div className="container">

            <h1>Secure Student Management</h1>

            <p className="message">{message}</p>

            {/* Custom Popup */}
            {popup !== "" && (
    <div className="popup-overlay">
        <div className={`popup-box ${popupType}`}>

            <div className="popup-icon">
                {popupType === "success" ? "✓" : "!"}
            </div>

            <h2>
                {popupType === "success"
                    ? "Success!"
                    : "Duplicate Student"}
            </h2>

            <p>{popup}</p>

            <button onClick={() => {
                setPopup("");
                setPopupType("");
            }}>
                OK
            </button>

        </div>
    </div>
)}

            {!token ? (

                // Login Form
                <form onSubmit={handleLogin} className="login">

                    <img
        src="/MB.jpg"
        alt="Student Login"
        className="MB"
    />

                    <h2>User Login</h2>

                    <input
                        type="text"
                        placeholder="Username"
                        value={username}
                        onChange={e => setUsername(e.target.value)}
                        required
                    />

                    <input
                        type="password"
                        placeholder="Password"
                        value={password}
                        onChange={e => setPassword(e.target.value)}
                        required
                    />

                    <button type="submit">Login</button>

                </form>

            ) : (

                // Student Dashboard
                <div>

                    <h2>Student Dashboard</h2>

                    <p>JWT Authentication Successful!</p>

                    <button onClick={logout}>
                        Logout
                    </button>

                    <button onClick={() => fetchStudents()}>
                        Get Students
                    </button>

                    {/* Add Student Form */}
                    <form onSubmit={addStudent} className="add-form">

                        <h3>Add New Student</h3>

                        <input
                            placeholder="Student Name"
                            value={name}
                            onChange={e => setName(e.target.value)}
                            required
                        />

                        <input
                            placeholder="Course"
                            value={course}
                            onChange={e => setCourse(e.target.value)}
                            required
                        />

                        <button type="submit">
                            Add Student
                        </button>

                    </form>

                    {/* Student List */}
                    <h3>Student List</h3>

                    <table>

                        <thead>
                            <tr>
                                <th>ID</th>
                                <th>Name</th>
                                <th>Course</th>
                                <th>Action</th>
                            </tr>
                        </thead>

                        <tbody>

                            {students.map(student => (
                                <tr key={student.id}>

                                    <td>{student.id}</td>

                                    <td>{student.name}</td>

                                    <td>{student.course}</td>

                                    <td>
                                        <button
                                            onClick={() =>
                                                deleteStudent(student.id)
                                            }
                                        >
                                            Delete
                                        </button>
                                    </td>

                                </tr>
                            ))}

                        </tbody>

                    </table>

                </div>

            )}

        </div>
    );
}

export default App;

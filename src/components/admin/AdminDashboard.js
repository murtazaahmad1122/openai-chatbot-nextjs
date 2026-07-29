"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import styles from "@/app/admin/admin.module.css";

export default function AdminDashboard() {
  const [users, setUsers] = useState([]);
  const [error, setError] = useState("");

  useEffect(() => {
    fetch("/api/admin/users")
      .then(async (response) => {
        const data = await response.json();
        if (!response.ok) throw new Error(data.error);
        return data.users;
      })
      .then(setUsers)
      .catch((requestError) => setError(requestError.message));
  }, []);

  return (
    <main className={styles.page}>
      <section className={styles.panel}>
        <header>
          <div>
            <p>Administration</p>
            <h1>Users and conversations</h1>
          </div>
          <Link href="/chat">Back to chat</Link>
        </header>
        {error ? (
          <div className={styles.error}>{error}</div>
        ) : (
          <div className={styles.tableWrap}>
            <table>
              <thead>
                <tr><th>User</th><th>Role</th><th>Chats</th><th>Joined</th></tr>
              </thead>
              <tbody>
                {users.map((user) => (
                  <tr key={user.id}>
                    <td><strong>{user.name}</strong><span>{user.email}</span></td>
                    <td><span className={styles.role}>{user.role}</span></td>
                    <td>{user.chatCount}</td>
                    <td>{new Date(user.createdAt).toLocaleDateString()}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </main>
  );
}

import Link from "next/link";
import { redirect } from "next/navigation";
import { getSession } from "@/lib/auth";
import styles from "./settings.module.css";

export default async function SettingsPage() {
  const session = await getSession();
  if (!session) redirect("/login");

  return (
    <main className={styles.page}>
      <section className={styles.panel}>
        <aside>
          <Link href="/chat">← Back to chat</Link>
          <h1>Settings</h1>
          <nav>
            <a href="#personalization">Personalization</a>
            <a href="#profile">Profile</a>
            <a href="#general">General</a>
            <a href="#help">Help</a>
          </nav>
        </aside>
        <div className={styles.content}>
          <section id="personalization">
            <p className={styles.eyebrow}>Personalization</p>
            <h2>Customize your experience</h2>
            <p>Personal instructions and response preferences can be added here as the application grows.</p>
          </section>
          <section id="profile">
            <p className={styles.eyebrow}>Profile</p>
            <h2>{session.name}</h2>
            <dl>
              <div><dt>Email</dt><dd>{session.email}</dd></div>
              <div><dt>Account type</dt><dd>{session.role}</dd></div>
            </dl>
          </section>
          <section id="general">
            <p className={styles.eyebrow}>General</p>
            <h2>Application settings</h2>
            <p>Your chat history is saved to your MongoDB account and remains private to your user.</p>
          </section>
          <section id="help">
            <p className={styles.eyebrow}>Help</p>
            <h2>Using the chat</h2>
            <p>Press Enter to send, Shift + Enter for a new line, and use the down-arrow button to jump to the latest response.</p>
          </section>
        </div>
      </section>
    </main>
  );
}

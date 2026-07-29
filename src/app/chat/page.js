import { redirect } from "next/navigation";
import ChatApp from "@/components/chat/ChatApp";
import { getSession } from "@/lib/auth";

export default async function ChatPage() {
  const session = await getSession();
  if (!session) redirect("/login");

  return (
    <ChatApp
      user={{
        id: session.userId,
        name: session.name,
        email: session.email,
        role: session.role,
      }}
    />
  );
}

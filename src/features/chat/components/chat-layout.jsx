import { ChatSidebar } from "./chat-sidebar";

export function ChatLayout() {
  return (
    <div className="flex h-screen overflow-hidden bg-background">
      <ChatSidebar />

      <main className="flex min-w-0 flex-1 flex-col">
        <div className="flex flex-1 items-center justify-center p-6">
          <div className="max-w-sm text-center">
            <div className="mx-auto mb-5 flex h-16 w-16 items-center justify-center rounded-2xl bg-primary/10 text-3xl text-primary">
              <span aria-hidden="true">✉</span>
            </div>

            <h2 className="text-xl font-semibold text-foreground">
              Welcome to ScaleChat
            </h2>

            <p className="mt-2 text-sm leading-6 text-muted">
              Select a conversation from your sidebar or start a new
              conversation to connect with someone.
            </p>
          </div>
        </div>
      </main>
    </div>
  );
}

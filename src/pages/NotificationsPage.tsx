import { Link } from "react-router-dom";
import { ErrorState, LoadingState } from "../components/QueryStates";
import type { NotificationItem } from "../lib/api";
import { useMarkNotificationsRead, useNotifications } from "../hooks/useBeliefAtlas";

export function NotificationsPage() {
  const notifications = useNotifications();
  const markAllRead = useMarkNotificationsRead();

  if (notifications.isLoading) {
    return (
      <LoadingState
        title="Loading notifications"
        description="Fetching replies, moderation notices, and workflow updates."
      />
    );
  }

  if (notifications.isError || !notifications.data) {
    return (
      <ErrorState
        title="Notifications unavailable"
        description="Your notification feed could not be loaded."
      />
    );
  }

  return (
    <section className="stack-lg">
      <div className="panel stack">
        <div className="section-heading">
          <div>
            <span className="eyebrow">Notifications</span>
            <h1>Activity Feed</h1>
          </div>
          <button type="button" className="button button-secondary" onClick={() => markAllRead.mutate()}>
            Mark all read
          </button>
        </div>
      </div>

      <div className="stack">
        {notifications.data.map((item) => (
          <article key={item.id} className="panel stack">
            <div className="section-heading">
              <strong>
                {notificationHref(item) ? (
                  <Link to={notificationHref(item)!}>{item.message}</Link>
                ) : (
                  item.message
                )}
              </strong>
              <span className={item.readAt ? "truth-badge deprecated" : "truth-badge canonical"}>
                {item.readAt ? "Read" : "Unread"}
              </span>
            </div>
            <p className="muted">
              {item.notificationType} | {item.createdAt}
            </p>
          </article>
        ))}
      </div>
    </section>
  );
}

function notificationHref(item: NotificationItem) {
  if (item.href) {
    return item.href;
  }

  if (!item.entityType || !item.entityId) {
    return null;
  }

  switch (item.entityType) {
    case "post":
      return `/posts/${item.entityId}`;
    case "node":
      return `/nodes/${item.entityId}`;
    case "page":
      return `/pages/${item.entityId}`;
    case "community":
      return `/communities/${item.entityId}`;
    default:
      return null;
  }
}

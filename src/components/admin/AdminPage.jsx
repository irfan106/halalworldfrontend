import React, { useCallback, useEffect, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import RefreshIcon from "@mui/icons-material/Refresh";
import { getInbox, IS_SET_UP, leave, signIn, watchUser } from "../../lib/adminSession";
import usePageTitle from "../../lib/usePageTitle";
import { keepUpdates } from "../../lib/useUpdates";
import LoadingRows from "../explore/LoadingRows";
import Corrections from "./Corrections";
import Inbox from "./Inbox";
import Listings from "./Listings";
import { describeTrouble } from "./trouble";
import "../explore/explore.css";
import "./admin.css";

const Gate = ({ title, children }) => (
  <div className="wrap notice">
    <h1>{title}</h1>
    {children}
  </div>
);

const SignIn = () => {
  const [problem, setProblem] = useState("");
  const start = () =>
    signIn().catch(({ code = "" }) => {
      if (/closed-by-user|cancelled/.test(code)) return;
      // New accounts are turned off in Firebase, so a stranger stops here.
      setProblem(
        code === "auth/admin-restricted-operation"
          ? "This Google account can't open the admin page. Sign in with the one that looks after Halal World."
          : "Google didn't sign you in. Allow pop-ups for this site, then try again."
      );
    });
  return (
    <Gate title="Admin">
      <p>Sign in with the Google account that looks after Halal World.</p>
      <button type="button" className="button button--primary" onClick={start}>Sign in with Google</button>
      <p role="status">{problem}</p>
    </Gate>
  );
};

const TABS = [["", "To review"], ["listings", "Listings"], ["corrections", "Corrections"]];

const Office = ({ user }) => {
  const [params] = useSearchParams();
  const tab = params.get("tab") || (params.get("place") ? "listings" : "");
  const [inbox, setInbox] = useState(null);
  const [problem, setProblem] = useState("");

  const load = useCallback(async () => {
    setProblem("");
    try {
      const next = await getInbox();
      keepUpdates(next.updates);
      setInbox(next);
    } catch (error) {
      setProblem(error.message);
    }
  }, []);
  useEffect(() => {
    load();
  }, [load]);

  if (problem === "account") {
    return (
      <Gate title="This account can't open this page">
        <p>You're signed in as {user.email}. Sign out, then choose the account that looks after Halal World.</p>
        <button type="button" className="button button--primary" onClick={leave}>Sign out</button>
      </Gate>
    );
  }

  const waiting = inbox ? inbox.reports.length + inbox.photos.length : 0;
  return (
    <div className="wrap admin">
      <div className="admin__head">
        <div>
          <h1>Admin</h1>
          <p>Signed in as {user.email}</p>
        </div>
        <button type="button" className="button" onClick={leave}>Sign out</button>
      </div>
      <nav className="pills admin__tabs" aria-label="Admin">
        {TABS.map(([key, label]) => (
          <Link key={key} to={key ? `/admin?tab=${key}` : "/admin"} state={{ keepScroll: true }} aria-current={tab === key ? "page" : undefined}>
            {label}
            {key === "" && waiting > 0 && ` (${waiting})`}
          </Link>
        ))}
      </nav>
      {problem ? (
        <div className="notice">
          <p role="alert">{describeTrouble(problem)}</p>
          <button type="button" className="button button--primary" onClick={load}>
            <RefreshIcon aria-hidden="true" />
            Try again
          </button>
        </div>
      ) : !inbox ? (
        <LoadingRows count={3} label="Loading" />
      ) : tab === "listings" ? (
        <Listings />
      ) : tab === "corrections" ? (
        <Corrections />
      ) : (
        <Inbox inbox={inbox} onChange={setInbox} />
      )}
    </div>
  );
};

const AdminPage = () => {
  usePageTitle("Admin");
  const [user, setUser] = useState(undefined);
  useEffect(() => watchUser(setUser), []);

  if (!IS_SET_UP) {
    return (
      <Gate title="Admin">
        <p>Signing in isn't set up yet. The README explains how, under "Admin page".</p>
      </Gate>
    );
  }
  if (user === undefined) return <div className="wrap admin"><LoadingRows count={2} label="Loading" /></div>;
  return user ? <Office key={user.uid} user={user} /> : <SignIn />;
};

export default AdminPage;

import { useEffect, useState } from 'react';
import { collection, doc, onSnapshot, query, where } from 'firebase/firestore';
import { db } from '../firebase';

const INITIAL = { data: undefined, loading: true, error: null };

/** Live document. Pass null to skip. data is null when the doc does not exist. */
export function useDocument(path) {
  const [state, setState] = useState(INITIAL);
  useEffect(() => {
    if (!path) {
      setState({ data: null, loading: false, error: null });
      return undefined;
    }
    setState(INITIAL);
    return onSnapshot(
      doc(db, path),
      (snap) => setState({ data: snap.exists() ? snap.data() : null, loading: false, error: null }),
      (error) => setState({ data: null, loading: false, error }),
    );
  }, [path]);
  return state;
}

/** Live collection, optionally filtered with a single [field, op, value] clause. */
export function useCollection(path, filter) {
  const [state, setState] = useState(INITIAL);
  const key = JSON.stringify(filter ?? null);
  useEffect(() => {
    setState(INITIAL);
    const clause = JSON.parse(key);
    const ref = collection(db, path);
    return onSnapshot(
      clause ? query(ref, where(...clause)) : ref,
      (snap) => setState({ data: snap.docs.map((d) => ({ id: d.id, ...d.data() })), loading: false, error: null }),
      (error) => setState({ data: [], loading: false, error }),
    );
  }, [path, key]);
  return { ...state, data: state.data ?? [] };
}

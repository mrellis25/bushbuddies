import { Link } from 'react-router-dom';

export default function NotFound() {
  return (
    <div className="py-20 text-center">
      <h1 className="mb-4 text-3xl">You wandered off the map</h1>
      <Link to="/" className="btn-primary">Back to the roster</Link>
    </div>
  );
}

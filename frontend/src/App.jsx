import { useState } from 'react';
import { v4 as uuidv4 } from 'uuid';

import CartSidebar from './components/CartSidebar';

const getSessionId = () => {
  let sid = localStorage.getItem('sessionId')
  if (!sid) {
    sid = `session_${uuidv4()}`
    localStorage.setItem('sessionId', sid)
  }
  return sid;
};

function App() {
  const [sessionId] = useState(getSessionId());

  const [order, setOrder] = useState(null);

  const handleOrderSuccess = (order) => {
    setOrder(order)
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="flex flex-col md:flex-row mx-auto min-h-screen">

        <main className="flex-1 px-6 py-10 flex flex-col justify-center">
          <div className="max-w-2xl mx-auto">
            <h1 className="text-3xl font-bold mb-2 text-gray-900">E-Commerce Shopping Cart</h1>
            <p className="mb-6 text-gray-600 text-sm">Session ID: <code className="bg-gray-100 px-2 py-1 rounded text-xs">{sessionId}</code></p>

            {order && (
              <div className="bg-green-50 border border-green-200 rounded p-6 mb-6">
                <h2 className="text-xl font-semibold text-green-800 mb-2">Order Confirmed!</h2>
                <p className="mb-1 text-green-900">Order ID: <strong>{order.id}</strong></p>
                <p className="mb-1 text-green-900">Amount: <strong>${order.total.toFixed(2)}</strong></p>
              </div>
            )}

            <div className="bg-white border border-gray-200 rounded-lg shadow p-8">
              <h2 className="text-lg font-semibold mb-4 text-gray-800">Welcome!</h2>
              <ul className="list-disc pl-5 text-gray-700 text-sm space-y-1">
                <li>Use the cart sidebar to view, update, and checkout your cart.</li>
                <li>Try adding/removing items, applying coupons, and checking out.</li>
                <li>All cart operations are fully interactive.</li>
              </ul>
            </div>
          </div>
        </main>

        <aside className="w-full md:w-[380px] bg-gray-100 border-l border-gray-200 p-0 flex-shrink-0">
          <CartSidebar sessionId={sessionId} onOrderSuccess={handleOrderSuccess} />
        </aside>
      </div>
    </div>
  )
}

export default App

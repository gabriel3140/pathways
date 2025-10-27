import React, { useState } from 'react';
import { Trash2, X } from 'lucide-react';

function DeletePartner({ partnerId, partnerName, onDelete }) {
  const [showConfirmation, setShowConfirmation] = useState(false);

  const handleDelete = () => {
    onDelete(partnerId);
    setShowConfirmation(false);
  };

  return (
    <>
      <button
        className="h-6 w-6 flex items-center justify-center text-red-500 rounded"
        title="Delete"
        onClick={() => setShowConfirmation(true)}
      >
        <Trash2 className="h-4 w-4" />
      </button>
      {showConfirmation && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg p-6 max-w-md w-full">
            <div className="flex justify-between items-center mb-4">
              <h3 className="text-lg font-medium text-gray-900">Confirm Deletion</h3>
              <button
                onClick={() => setShowConfirmation(false)}
                className="text-gray-400 hover:text-gray-500"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <div className="mb-5">
              <p className="text-sm text-gray-500">
                Are you sure you want to delete the partnership with <span className="font-semibold">{partnerName}</span>? This action cannot be undone.
              </p>
            </div>
            <div className="flex justify-end space-x-3">
              <button
                type="button"
                className="border border-gray-500 rounded px-4 py-2 text-sm text-black font-medium hover:bg-gray-300"
                onClick={() => setShowConfirmation(false)}
              >
                Cancel
              </button>
              <button
                type="button"
                className="bg-red-600 hover:bg-red-700 text-white px-4 py-2 rounded text-sm font-medium"
                onClick={handleDelete}
              >
                Delete
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}

export default DeletePartner;

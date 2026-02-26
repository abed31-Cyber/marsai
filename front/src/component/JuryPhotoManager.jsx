import React, { useState, useRef } from 'react';
import PropTypes from 'prop-types';
import axios from '../api'; 

export default function JuryPhotoManager({ juryId, initialPhotoUrl, onPhotoUpdate }) {
  const [currentPhoto, setCurrentPhoto] = useState(initialPhotoUrl);
  const [selectedFile, setSelectedFile] = useState(null);
  const [preview, setPreview] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const fileInputRef = useRef(null);

  // Constants
  const MAX_SIZE_MB = 5;
  const ALLOWED_TYPES = ['image/jpeg', 'image/png', 'image/webp'];

  const handleFileSelect = (e) => {
    const file = e.target.files[0];
    if (!file) return;

    // Validate type
    if (!ALLOWED_TYPES.includes(file.type)) {
      setError('Format non supporté (JPG, PNG, WebP uniquement)');
      return;
    }

    // Validate size
    if (file.size > MAX_SIZE_MB * 1024 * 1024) {
      setError(`Le fichier dépasse ${MAX_SIZE_MB} Mo`);
      return;
    }

    setError('');
    setSelectedFile(file);
    setPreview(URL.createObjectURL(file));
  };

  const handleUpload = async () => {
    if (!selectedFile || !juryId) return;

    setLoading(true);
    setError('');

    const formData = new FormData();
    formData.append('photo', selectedFile);

    try {
      // Trying /jury-profiles first as it seems to be mounted at root based on app.js
      const response = await axios.post(`/jury-profiles/photo/${juryId}`, formData, {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      });

      const newUrl = response.data.pdp_url;
      setCurrentPhoto(newUrl);
      setPreview(null);
      setSelectedFile(null);
      if (onPhotoUpdate) onPhotoUpdate(newUrl);
      
    } catch (err) {
      console.error(err);
      setError('Erreur lors de l\'upload');
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async () => {
    if (!window.confirm('Voulez-vous vraiment supprimer cette photo ?')) return;

    setLoading(true);
    try {
      await axios.delete(`/jury-profiles/photo/${juryId}`);
      setCurrentPhoto('');
      setPreview(null);
      setSelectedFile(null);
      if (onPhotoUpdate) onPhotoUpdate('');
    } catch (err) {
      console.error(err);
      setError('Erreur lors de la suppression');
    } finally {
      setLoading(false);
    }
  };

  const handleCancel = () => {
    setSelectedFile(null);
    setPreview(null);
    if (fileInputRef.current) fileInputRef.current.value = '';
    setError('');
  };

  // Helper to complete the URL if it is relative
  const getDisplayUrl = (path) => {
    if (!path) return null;
    if (path.startsWith('blob:')) return path;
    if (path.startsWith('http')) return path;
    const baseUrl = import.meta.env.VITE_API_TARGET || 'http://localhost:3000';
    return `${baseUrl}${path}`;
  };

  const displaySrc = preview || getDisplayUrl(currentPhoto);

  return (
    <div className="p-4 border rounded-lg shadow-sm bg-white max-w-sm">
      <h3 className="text-lg font-semibold mb-3">Photo du Membre</h3>
      
      {error && <div className="text-red-500 text-sm mb-2">{error}</div>}

      <div className="flex flex-col items-center mb-4">
        {displaySrc ? (
          <img 
            src={displaySrc} 
            alt="Jury" 
            className="w-32 h-32 object-cover rounded-full mb-2 border-2 border-gray-200"
          />
        ) : (
          <div className="w-32 h-32 bg-gray-200 rounded-full flex items-center justify-center mb-2 text-gray-400">
            <span>Pas de photo</span>
          </div>
        )}
      </div>

      <div className="flex flex-col gap-2">
        {!selectedFile ? (
          <>
            <input 
              type="file" 
              ref={fileInputRef}
              onChange={handleFileSelect} 
              accept=".jpg,.jpeg,.png,.webp"
              className="hidden" 
            />
            <button 
              onClick={() => fileInputRef.current.click()}
              className="bg-blue-500 text-white px-4 py-2 rounded hover:bg-blue-600 transition text-sm"
              disabled={loading}
            >
              {currentPhoto ? 'Remplacer la photo' : 'Ajouter une photo'}
            </button>
            
            {currentPhoto && (
              <button 
                onClick={handleDelete}
                className="bg-red-500 text-white px-4 py-2 rounded hover:bg-red-600 transition text-sm"
                disabled={loading}
              >
                Supprimer
              </button>
            )}
          </>
        ) : (
          <div className="flex gap-2 justify-center">
            <button 
              onClick={handleUpload}
              className="bg-green-500 text-white px-4 py-2 rounded hover:bg-green-600 transition text-sm"
              disabled={loading}
            >
              {loading ? 'Envoi...' : 'Confirmer'}
            </button>
            <button 
              onClick={handleCancel}
              className="bg-gray-400 text-white px-4 py-2 rounded hover:bg-gray-500 transition text-sm"
              disabled={loading}
            >
              Annuler
            </button>
          </div>
        )}
      </div>
    </div>
  );
}

JuryPhotoManager.propTypes = {
  juryId: PropTypes.number.isRequired,
  initialPhotoUrl: PropTypes.string,
  onPhotoUpdate: PropTypes.func,
};


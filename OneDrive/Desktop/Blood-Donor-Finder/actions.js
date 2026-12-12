'use strict';

const BLOOD_GROUPS = new Set(['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-']);

class DonorActionError extends Error {
  constructor(message, code) {
    super(message);
    this.name = 'DonorActionError';
    this.code = code;
  }
}

function requiredText(value, field) {
  if (typeof value !== 'string' || value.trim() === '') {
    throw new DonorActionError(`${field} is required.`, 'INVALID_INPUT');
  }

  return value.trim();
}

function validateDonor(input) {
  if (!input || typeof input !== 'object' || Array.isArray(input)) {
    throw new DonorActionError('Donor details must be an object.', 'INVALID_INPUT');
  }

  const name = requiredText(input.name, 'Name');
  const email = requiredText(input.email, 'Email').toLowerCase();
  const phone = requiredText(input.phone, 'Phone');
  const bloodGroup = requiredText(input.bloodGroup, 'Blood group').toUpperCase();
  const location = requiredText(input.location, 'Location');

  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    throw new DonorActionError('Email address is invalid.', 'INVALID_INPUT');
  }

  const phoneDigits = phone.replace(/\D/g, '');
  if (phoneDigits.length < 7 || phoneDigits.length > 15) {
    throw new DonorActionError('Phone number must contain 7 to 15 digits.', 'INVALID_INPUT');
  }

  if (!BLOOD_GROUPS.has(bloodGroup)) {
    throw new DonorActionError('Blood group is invalid.', 'INVALID_INPUT');
  }

  return { name, email, phone, bloodGroup, location };
}

function isValidDonorId(donorId) {
  return (typeof donorId === 'string' && donorId.trim() !== '')
    || (typeof donorId === 'number' && Number.isFinite(donorId));
}

function createDonorActions(repository) {
  if (!repository
    || typeof repository.create !== 'function'
    || typeof repository.findById !== 'function'
    || typeof repository.setAvailability !== 'function') {
    throw new TypeError(
      'Repository must implement create, findById, and setAvailability methods.'
    );
  }

  return {
    async registerDonor(input) {
      const donor = validateDonor(input);
      return repository.create({ ...donor, available: true });
    },

    async toggleAvailability(donorId) {
      if (!isValidDonorId(donorId)) {
        throw new DonorActionError('A valid donor ID is required.', 'INVALID_INPUT');
      }

      const donor = await repository.findById(donorId);
      if (!donor) {
        throw new DonorActionError('Donor was not found.', 'NOT_FOUND');
      }
      if (typeof donor.available !== 'boolean') {
        throw new DonorActionError(
          'Donor availability must be a boolean.',
          'INVALID_DONOR_STATE'
        );
      }

      return repository.setAvailability(donorId, !donor.available);
    }
  };
}

module.exports = { createDonorActions, DonorActionError };

export const validateClient = (client) => {
  const errors = {};

  if (!client.name || client.name.trim() === '') {
    errors.name = 'Nome é obrigatório';
  }

  if (!client.phone || client.phone.trim() === '') {
    errors.phone = 'Telefone é obrigatório';
  }

  return {
    isValid: Object.keys(errors).length === 0,
    errors,
  };
};

export const validateEquipment = (equipment) => {
  const errors = {};


  if (!equipment.brand || equipment.brand.trim() === '') {
    errors.brand = 'Marca é obrigatória';
  }

  if (!equipment.model || equipment.model.trim() === '') {
    errors.model = 'Modelo é obrigatório';
  }

  return {
    isValid: Object.keys(errors).length === 0,
    errors,
  };
};


import re

# 1. Update Equipment.jsx
with open('src/pages/Equipment.jsx', 'r', encoding='utf-8') as f:
    eq_content = f.read()

old_eq_effect = """    setEquipmentList([
      { id: 1, rr_id: 'RR-1001', reg_number: 'AB-1234', make: 'Volvo', model: 'FMX Dump Truck', classification: 'Heavy Machinery', eng_no: 'ENG890123', chassis_no: 'CHAS901234', license_expiry: '2026-12-31', insurance_expiry: '2027-01-15', status: 'Working', fuel_type: 'Auto Diesel' },
      { id: 2, rr_id: 'RR-1002', reg_number: 'N/A', make: 'Caterpillar', model: '320 Excavator', classification: 'Heavy Machinery', eng_no: 'ENG123456', chassis_no: 'CHAS234567', license_expiry: '2028-05-20', insurance_expiry: '2027-06-10', status: 'In Maintenance', fuel_type: 'Auto Diesel' },
      { id: 3, rr_id: 'RR-1003', reg_number: 'WP-8899', make: 'Toyota', model: 'Hilux', classification: 'Light Vehicle', eng_no: 'ENG456789', chassis_no: 'CHAS567890', license_expiry: '2027-11-10', insurance_expiry: '2028-02-12', status: 'Parked', fuel_type: 'Petrol 92' },
    ]);"""

new_eq_effect = """    const storedEq = JSON.parse(localStorage.getItem('equipment_list'));
    if (storedEq && storedEq.length > 0) {
      setEquipmentList(storedEq);
    } else {
      const initial = [
        { id: 1, rr_id: 'RR-1001', reg_number: 'AB-1234', make: 'Volvo', model: 'FMX Dump Truck', classification: 'Heavy Machinery', eng_no: 'ENG890123', chassis_no: 'CHAS901234', license_expiry: '2026-12-31', insurance_expiry: '2027-01-15', status: 'Working', fuel_type: 'Auto Diesel' },
        { id: 2, rr_id: 'RR-1002', reg_number: 'N/A', make: 'Caterpillar', model: '320 Excavator', classification: 'Heavy Machinery', eng_no: 'ENG123456', chassis_no: 'CHAS234567', license_expiry: '2028-05-20', insurance_expiry: '2027-06-10', status: 'In Maintenance', fuel_type: 'Auto Diesel' },
        { id: 3, rr_id: 'RR-1003', reg_number: 'WP-8899', make: 'Toyota', model: 'Hilux', classification: 'Light Vehicle', eng_no: 'ENG456789', chassis_no: 'CHAS567890', license_expiry: '2027-11-10', insurance_expiry: '2028-02-12', status: 'Parked', fuel_type: 'Petrol 92' },
      ];
      localStorage.setItem('equipment_list', JSON.stringify(initial));
      setEquipmentList(initial);
    }"""

eq_content = eq_content.replace(old_eq_effect, new_eq_effect)

with open('src/pages/Equipment.jsx', 'w', encoding='utf-8') as f:
    f.write(eq_content)


# 2. Update EquipmentProfile.jsx
with open('src/pages/EquipmentProfile.jsx', 'r', encoding='utf-8') as f:
    prof_content = f.read()

old_prof_state = """  // Mock equipment data
  const [equipment, setEquipment] = useState({
    rr_id: id,
    make: 'Volvo',
    model: 'FMX Dump Truck',
    classification: 'Heavy Machinery',
    reg_number: 'AB-1234',
    eng_no: 'ENG890123',
    chassis_no: 'CHAS901234',
    status: 'Working'
  });"""

new_prof_state = """  // Load equipment from localStorage
  const [equipment, setEquipment] = useState(() => {
    const stored = JSON.parse(localStorage.getItem('equipment_list') || '[]');
    const found = stored.find(e => e.rr_id === id);
    if (found) return found;
    return {
      rr_id: id,
      make: 'Volvo',
      model: 'FMX Dump Truck',
      classification: 'Heavy Machinery',
      reg_number: 'AB-1234',
      eng_no: 'ENG890123',
      chassis_no: 'CHAS901234',
      status: 'Working'
    };
  });
  
  const handleStatusChange = (e) => {
    const newStatus = e.target.value;
    const updated = { ...equipment, status: newStatus };
    setEquipment(updated);
    
    // Persist to localStorage
    const stored = JSON.parse(localStorage.getItem('equipment_list') || '[]');
    const updatedList = stored.map(item => item.rr_id === id ? updated : item);
    
    // If it's a new mock equipment not in list, we add it
    if (!stored.some(item => item.rr_id === id)) {
      updatedList.push(updated);
    }
    
    localStorage.setItem('equipment_list', JSON.stringify(updatedList));
  };"""

prof_content = prof_content.replace(old_prof_state, new_prof_state)

old_prof_select = """onChange={e => setEquipment({...equipment, status: e.target.value})}"""
new_prof_select = """onChange={handleStatusChange}"""

prof_content = prof_content.replace(old_prof_select, new_prof_select)

with open('src/pages/EquipmentProfile.jsx', 'w', encoding='utf-8') as f:
    f.write(prof_content)

print("Status fix applied!")

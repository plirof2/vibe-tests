// ========================================
// DATViewer Data Compatibility Layer
// ========================================
// This file provides compatibility between CSB.db and CSB.d.databases
// for the DATviewer HTML interface.
// Load this file AFTER data.js

// Create CSB.d if it doesn't exist
CSB.d = CSB.d || {};

// Alias CSB.db as CSB.d.databases for DATviewer compatibility
// This allows DATviewer to use CSB.d.databases.GetCommonAddressByType(db, index)
// while the actual data is stored in CSB.db
CSB.d.databases = CSB.db;

// Also provide direct access to db functions through d.databases for DATviewer
// This maps GetCommonAddressByType to the actual CSB.db method
if (CSB.d.databases && !CSB.d.databases.GetCommonAddressByType) {
    CSB.d.databases.GetCommonAddressByType = function(dbType, index) {
        if (!CSB.db || !CSB.db.m_Address) return null;
        if (index < 0 || index >= CSB.db.m_numEnt[dbType]) return null;
        
        var dbData = CSB.db.m_Address[dbType];
        if (!dbData) return null;
        
        var entrySize = 4; // Default entry size
        var offset = index * entrySize;
        
        // Return a subarray view for this entry
        return dbData.subarray(offset, offset + entrySize);
    };
}

console.log('DATViewer_data_compat: CSB.d.databases = CSB.db linked');
console.log('DATViewer_data_compat: m_Address available:', CSB.db && CSB.db.m_Address ? 'yes' : 'no');
console.log('DATViewer_data_compat: m_numEnt available:', CSB.db && CSB.db.m_numEnt ? 'yes' : 'no');

let db;

const request = indexedDB.open(
  "OrderManagementDB",
  1
);

request.onupgradeneeded = function (e) {

  db = e.target.result;

  if (!db.objectStoreNames.contains("orders")) {

    const store = db.createObjectStore(
      "orders",
      {
        keyPath: "id",
        autoIncrement: true,
      }
    );

    store.createIndex(
      "item",
      "item",
      { unique: false }
    );

    store.createIndex(
      "color",
      "color",
      { unique: false }
    );
  }
};

request.onsuccess = function (e) {

  db = e.target.result;

  loadAllOrders();
};
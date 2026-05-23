let masterItems = [];

fetch("items.json")
.then(res=>res.json())
.then(data=>{

  masterItems = data;

  loadItemSuggestions();
});

let allOrders =
JSON.parse(localStorage.getItem("orders"))
|| [];

document.getElementById("date").valueAsDate =
new Date();


/* ===========================
   MASTER
=========================== */

function loadItemSuggestions(){

  const datalist =
  document.getElementById("itemList");

  datalist.innerHTML = "";

  masterItems.forEach(item=>{

    datalist.innerHTML +=
    `<option value="${item.item}">`;
  });
}


/* ===========================
   PARTY + BRAND MASTER
=========================== */

function loadMasters(){

  const parties =
  [...new Set(allOrders.map(o=>o.party))];

  const brands =
  [...new Set(allOrders.map(o=>o.brand))];

  const partyList =
  document.getElementById("partyList");

  const brandList =
  document.getElementById("brandList");

  partyList.innerHTML = "";
  brandList.innerHTML = "";

  parties.forEach(p=>{

    partyList.innerHTML +=
    `<option value="${p}">`;
  });

  brands.forEach(b=>{

    brandList.innerHTML +=
    `<option value="${b}">`;
  });
}


/* ===========================
   ITEM CHANGE
=========================== */

function handleItemChange(input){

  const row =
  input.closest("tr");

  const item =
  input.value.toUpperCase();

  input.value = item;

  const itemData =
  masterItems.find(
    x=>x.item.toUpperCase()===item
  );

  if(!itemData) return;

  const colorSelect =
  row.querySelector(".colorSelect");

  colorSelect.innerHTML = "";

  itemData.colors.forEach(color=>{

    colorSelect.innerHTML += `

      <option value="${color}">
        ${color}
      </option>
    `;
  });

  const sizeInput =
  row.querySelector(".size");

  const listId =
  "sizeList" + Date.now();

  sizeInput.setAttribute("list", listId);

  const datalist =
  document.createElement("datalist");

  datalist.id = listId;

  itemData.sizes.forEach(size=>{

    datalist.innerHTML +=
    `<option value="${size}">`;
  });

  document.body.appendChild(datalist);
}


/* ===========================
   ADD COLORS
=========================== */

function addSelectedColors(select){

  const row =
  select.closest("tr");

  const textarea =
  row.querySelector(".colors");

  let current =
  textarea.value
  .split(",")
  .map(x=>x.trim())
  .filter(Boolean);

  Array.from(select.selectedOptions)
  .forEach(option=>{

    const value =
    option.value;

    const exists =
    current.some(
      x=>x.startsWith(value + "/")
    );

    if(!exists){

      current.push(`${value}/1`);
    }
  });

  textarea.value =
  current.join(", ");
}


/* ===========================
   ADD ROW
=========================== */

function addRow(){

  const tbody =
  document.getElementById("tableBody");

  const tr =
  document.createElement("tr");

  tr.innerHTML = `

    <td>

      <input
        list="itemList"
        class="item"
        onchange="handleItemChange(this)"
        oninput="this.value=this.value.toUpperCase()">

    </td>

    <td>

      <input
        class="size"
        oninput="this.value=this.value.toUpperCase()">

    </td>

    <td>

      <select
        class="colorSelect"
        multiple
        onchange="addSelectedColors(this)">
      </select>

    </td>

    <td>

      <textarea
        class="colors"
        placeholder="BK/1, WH/2"
        oninput="this.value=this.value.toUpperCase()"></textarea>

    </td>

    <td>

      <button onclick="removeRow(this)">
        DELETE
      </button>

    </td>
  `;

  tbody.appendChild(tr);
}


/* ===========================
   REMOVE ROW
=========================== */

function removeRow(btn){

  btn.closest("tr").remove();
}


/* ===========================
   VALIDATION
=========================== */

function validateColors(text){

  const entries =
  text.split(",");

  for(let e of entries){

    const clean = e.trim();

    if(!clean) continue;

    const parts =
    clean.split("/");

    if(parts.length !== 2){

      return false;
    }

    const ctn =
    Number(parts[1]);

    if(isNaN(ctn)){

      return false;
    }
  }

  return true;
}


/* ===========================
   SAVE
=========================== */

function saveOrder(){

  const orderNo =
  document.getElementById("orderNo")
  .value
  .toUpperCase()
  .trim();

  const date =
  document.getElementById("date").value;

  const party =
  document.getElementById("party")
  .value
  .toUpperCase()
  .trim();

  const brand =
  document.getElementById("brand")
  .value
  .toUpperCase()
  .trim();

  if(!orderNo){

    alert("ENTER ORDER NO");

    return;
  }

  const duplicate =
  allOrders.some(
    o=>o.orderNo===orderNo
  );

  if(duplicate){

    const allow =
    confirm(
      "ORDER EXISTS. SAVE AGAIN?"
    );

    if(!allow) return;
  }

  const rows =
  document.querySelectorAll("#tableBody tr");

  let added = 0;

  rows.forEach(row=>{

    const item =
    row.querySelector(".item")
    .value
    .toUpperCase()
    .trim();

    const size =
    row.querySelector(".size")
    .value
    .toUpperCase()
    .trim();

    const colors =
    row.querySelector(".colors")
    .value
    .toUpperCase()
    .trim();

    if(!item || !colors) return;

    if(!validateColors(colors)){

      alert(
        "INVALID FORMAT\nUSE BK/1, WH/2"
      );

      return;
    }

    colors.split(",")
    .forEach(entry=>{

      const parts =
      entry.trim().split("/");

      const color =
      parts[0];

      const ctn =
      Number(parts[1]);

      const sku =
      `${item}-${size}-${color}`;

      allOrders.push({

        id:String(
          Date.now()+Math.random()
        ),

        orderNo:String(orderNo),

        date,

        party,

        brand,

        item,

        size,

        color,

        ctn,

        sku,
      });

      added++;
    });
  });

  localStorage.setItem(
    "orders",
    JSON.stringify(allOrders)
  );

  alert(`${added} ROWS SAVED`);

  clearForm();

  loadAllOrders();
}


/* ===========================
   CLEAR FORM
=========================== */

function clearForm(){

  document.getElementById("orderNo").value="";
  document.getElementById("party").value="";
  document.getElementById("brand").value="";

  document.getElementById("tableBody").innerHTML="";
  
  addRow();
}


/* ===========================
   GRID
=========================== */

const gridOptions = {

  columnDefs:[

    {field:"orderNo"},
    {field:"date"},
    {field:"party"},
    {field:"brand"},
    {field:"item"},
    {field:"size"},
    {field:"color"},
    {field:"ctn"},
    {field:"sku"},
  ],

  rowData:[],

  pagination:true,

  paginationPageSize:50,

  defaultColDef:{
    sortable:true,
    filter:true,
    resizable:true,
    flex:1,
  },
};

const gridDiv =
document.querySelector("#myGrid");

const gridApi =
agGrid.createGrid(
  gridDiv,
  gridOptions
);


/* ===========================
   LOAD
=========================== */

function loadAllOrders(){

  gridApi.setGridOption(
    "rowData",
    allOrders
  );

  renderSummaries(allOrders);

  loadMasters();
}


/* ===========================
   FILTER
=========================== */

function filterData(){

  const item =
  document.getElementById("filterItem")
  .value
  .toUpperCase();

  const color =
  document.getElementById("filterColor")
  .value
  .toUpperCase();

  const filtered =
  allOrders.filter(o=>{

    return (

      o.item.includes(item)

      &&

      o.color.includes(color)
    );
  });

  gridApi.setGridOption(
    "rowData",
    filtered
  );

  renderSummaries(filtered);
}


/* ===========================
   SUMMARY
=========================== */

function renderSummaries(data){

  const itemMap = {};

  const itemColorMap = {};

  data.forEach(o=>{

    const itemKey =
    `${o.item}_${o.size}`;

    if(!itemMap[itemKey]){

      itemMap[itemKey] = {

        item:o.item,
        size:o.size,
        total:0,
      };
    }

    itemMap[itemKey].total += o.ctn;

    const colorKey =
    `${o.item}_${o.size}_${o.color}`;

    if(!itemColorMap[colorKey]){

      itemColorMap[colorKey] = {

        item:o.item,
        size:o.size,
        color:o.color,
        total:0,
      };
    }

    itemColorMap[colorKey].total += o.ctn;
  });

  renderItemSummary(itemMap);

  renderItemColorSummary(itemColorMap);
}


/* ===========================
   ITEM SUMMARY
=========================== */

function renderItemSummary(data){

  const body =
  document.getElementById("itemSummary");

  body.innerHTML = "";

  Object.values(data)
  .forEach(row=>{

    body.innerHTML += `

      <tr>

        <td>${row.item}</td>

        <td>${row.size}</td>

        <td>${row.total}</td>

      </tr>
    `;
  });
}


/* ===========================
   ITEM COLOR SUMMARY
=========================== */

function renderItemColorSummary(data){

  const body =
  document.getElementById(
    "itemColorSummary"
  );

  body.innerHTML = "";

  Object.values(data)
  .forEach(row=>{

    body.innerHTML += `

      <tr>

        <td>${row.item}</td>

        <td>${row.size}</td>

        <td>${row.color}</td>

        <td>${row.total}</td>

      </tr>
    `;
  });
}


/* ===========================
   EXPORT ORDERS
=========================== */

function exportOrders(){

  const worksheet =
  XLSX.utils.json_to_sheet(allOrders);

  const workbook =
  XLSX.utils.book_new();

  XLSX.utils.book_append_sheet(
    workbook,
    worksheet,
    "ORDERS"
  );

  XLSX.writeFile(
    workbook,
    "ORDERS.xlsx"
  );
}


/* ===========================
   EXPORT ITEM SUMMARY
=========================== */

function exportItemSummary(){

  const summaryMap = {};

  allOrders.forEach(o=>{

    const key =
    `${o.item}_${o.size}`;

    if(!summaryMap[key]){

      summaryMap[key] = {

        ITEM:o.item,
        SIZE:o.size,
        TOTAL_CTN:0,
      };
    }

    summaryMap[key].TOTAL_CTN += o.ctn;
  });

  const exportData =
  Object.values(summaryMap);

  const worksheet =
  XLSX.utils.json_to_sheet(exportData);

  const workbook =
  XLSX.utils.book_new();

  XLSX.utils.book_append_sheet(
    workbook,
    worksheet,
    "ITEM_SUMMARY"
  );

  XLSX.writeFile(
    workbook,
    "ITEM_SUMMARY.xlsx"
  );
}


/* ===========================
   EXPORT ITEM COLOR SUMMARY
=========================== */

function exportItemColorSummary(){

  const summaryMap = {};

  allOrders.forEach(o=>{

    const key =
    `${o.item}_${o.size}_${o.color}`;

    if(!summaryMap[key]){

      summaryMap[key] = {

        ITEM:o.item,
        SIZE:o.size,
        COLOR:o.color,
        TOTAL_CTN:0,
      };
    }

    summaryMap[key].TOTAL_CTN += o.ctn;
  });

  const exportData =
  Object.values(summaryMap);

  const worksheet =
  XLSX.utils.json_to_sheet(exportData);

  const workbook =
  XLSX.utils.book_new();

  XLSX.utils.book_append_sheet(
    workbook,
    worksheet,
    "ITEM_COLOR_SUMMARY"
  );

  XLSX.writeFile(
    workbook,
    "ITEM_COLOR_SUMMARY.xlsx"
  );
}


/* ===========================
   DELETE ORDER
=========================== */

function deleteOrderByOrderNo(){

  const orderNo =
  prompt(
    "ENTER ORDER NO"
  );

  if(!orderNo) return;

  const upper =
  orderNo.toUpperCase();

  const exists =
  allOrders.some(
    o=>o.orderNo===upper
  );

  if(!exists){

    alert("ORDER NOT FOUND");

    return;
  }

  const allow =
  confirm(
    `DELETE ${upper} ?`
  );

  if(!allow) return;

  allOrders =
  allOrders.filter(
    o=>o.orderNo!==upper
  );

  localStorage.setItem(
    "orders",
    JSON.stringify(allOrders)
  );

  loadAllOrders();

  alert("ORDER DELETED");
}


/* ===========================
   PRINT
=========================== */

function printInvoice(){

  const orderNo =
  prompt(
    "ENTER ORDER NO"
  );

  if(!orderNo) return;

  const data =
  allOrders.filter(
    o=>o.orderNo===orderNo.toUpperCase()
  );

  if(data.length===0){

    alert("ORDER NOT FOUND");

    return;
  }

  let html = `

    <h1>ORDER PRINT</h1>

    <h2>ORDER: ${orderNo}</h2>

    <table border="1"
      cellpadding="10"
      cellspacing="0">

      <tr>

        <th>ITEM</th>

        <th>SIZE</th>

        <th>COLOR</th>

        <th>CTN</th>

      </tr>
  `;

  data.forEach(o=>{

    html += `

      <tr>

        <td>${o.item}</td>

        <td>${o.size}</td>

        <td>${o.color}</td>

        <td>${o.ctn}</td>

      </tr>
    `;
  });

  html += "</table>";

  const w =
  window.open("");

  w.document.write(html);

  w.print();
}


/* ===========================
   DELETE ALL
=========================== */

function clearAllData(){

  const allow =
  confirm(
    "DELETE ALL DATA?"
  );

  if(!allow) return;

  localStorage.removeItem("orders");

  allOrders = [];

  loadAllOrders();
}


/* ===========================
   INITIAL
=========================== */

loadAllOrders();
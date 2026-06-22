#!/bin/bash
set -e

API_URL="${API_URL:-http://localhost:4544/api}"
PASS=0
FAIL=0

assert_status() {
  local name="$1"
  local expected="$2"
  local actual="$3"
  if [ "$actual" -eq "$expected" ]; then
    echo "✅ $name (HTTP $actual)"
    PASS=$((PASS + 1))
  else
    echo "❌ $name (expected $expected, got $actual)"
    FAIL=$((FAIL + 1))
  fi
}

echo "=== MolarWorks Integration Tests ==="
echo "API: $API_URL"
echo ""

HTTP_CODE=$(curl -s -o /dev/null -w "%{http_code}" "$API_URL/health")
assert_status "Health Check" 200 "$HTTP_CODE"

LOGIN_RESPONSE=$(curl -s -w "\n%{http_code}" "$API_URL/auth/login" \
  -H 'Content-Type: application/json' \
  -d '{"email":"demo@dislaboratuvar.com.tr","password":"demo123456"}')
HTTP_CODE=$(echo "$LOGIN_RESPONSE" | tail -1)
BODY=$(echo "$LOGIN_RESPONSE" | sed '$d')
assert_status "Login" 200 "$HTTP_CODE"

TOKEN=$(echo "$BODY" | python3 -c "import sys,json; print(json.load(sys.stdin)['accessToken'])" 2>/dev/null || echo "")

if [ -z "$TOKEN" ]; then
  echo "❌ Could not extract token"
  exit 1
fi

HTTP_CODE=$(curl -s -o /dev/null -w "%{http_code}" "$API_URL/dashboard/stats" -H "Authorization: Bearer $TOKEN")
assert_status "Dashboard Stats" 200 "$HTTP_CODE"

HTTP_CODE=$(curl -s -o /dev/null -w "%{http_code}" "$API_URL/dentists" -H "Authorization: Bearer $TOKEN")
assert_status "List Dentists" 200 "$HTTP_CODE"

HTTP_CODE=$(curl -s -o /dev/null -w "%{http_code}" "$API_URL/orders" -H "Authorization: Bearer $TOKEN")
assert_status "List Orders" 200 "$HTTP_CODE"

HTTP_CODE=$(curl -s -o /dev/null -w "%{http_code}" "$API_URL/production" -H "Authorization: Bearer $TOKEN")
assert_status "List Production" 200 "$HTTP_CODE"

HTTP_CODE=$(curl -s -o /dev/null -w "%{http_code}" "$API_URL/materials" -H "Authorization: Bearer $TOKEN")
assert_status "List Materials" 200 "$HTTP_CODE"

HTTP_CODE=$(curl -s -o /dev/null -w "%{http_code}" "$API_URL/invoices" -H "Authorization: Bearer $TOKEN")
assert_status "List Invoices" 200 "$HTTP_CODE"

CREATE_DENTIST=$(curl -s -w "\n%{http_code}" "$API_URL/dentists" \
  -H "Authorization: Bearer $TOKEN" \
  -H 'Content-Type: application/json' \
  -d '{"fullName":"Dr. Test Hekim","clinicName":"Test Kliniği","phone":"0555 111 22 33"}')
HTTP_CODE=$(echo "$CREATE_DENTIST" | tail -1)
assert_status "Create Dentist" 201 "$HTTP_CODE"

DENTIST_ID=$(echo "$CREATE_DENTIST" | sed '$d' | python3 -c "import sys,json; print(json.load(sys.stdin)['id'])" 2>/dev/null || echo "")

CREATE_ORDER=$(curl -s -w "\n%{http_code}" "$API_URL/orders" \
  -H "Authorization: Bearer $TOKEN" \
  -H 'Content-Type: application/json' \
  -d "{\"orderNumber\":\"MW-TEST-001\",\"prostheticType\":\"crown\",\"toothNumbers\":\"16\",\"shade\":\"A2\",\"dentistId\":\"$DENTIST_ID\",\"patientName\":\"Test Hasta\"}")
HTTP_CODE=$(echo "$CREATE_ORDER" | tail -1)
assert_status "Create Order" 201 "$HTTP_CODE"

ORDER_ID=$(echo "$CREATE_ORDER" | sed '$d' | python3 -c "import sys,json; print(json.load(sys.stdin)['id'])" 2>/dev/null || echo "")

STAGES_RESPONSE=$(curl -s "$API_URL/production/order/$ORDER_ID" -H "Authorization: Bearer $TOKEN")
STAGE_ID=$(echo "$STAGES_RESPONSE" | python3 -c "import sys,json; print(json.load(sys.stdin)[0]['id'])" 2>/dev/null || echo "")

if [ -n "$STAGE_ID" ]; then
  HTTP_CODE=$(curl -s -o /dev/null -w "%{http_code}" "$API_URL/production/$STAGE_ID" \
    -H "Authorization: Bearer $TOKEN" \
    -H 'Content-Type: application/json' \
    -X PATCH \
    -d '{"status":"completed","technicianName":"Test Teknisyen"}')
  assert_status "Update Production Stage" 200 "$HTTP_CODE"
fi

CREATE_MATERIAL=$(curl -s -w "\n%{http_code}" "$API_URL/materials" \
  -H "Authorization: Bearer $TOKEN" \
  -H 'Content-Type: application/json' \
  -d '{"name":"Test Porselen","category":"ceramic","unit":"gram","currentStock":100,"minStock":20,"unitPrice":15.5}')
HTTP_CODE=$(echo "$CREATE_MATERIAL" | tail -1)
assert_status "Create Material" 201 "$HTTP_CODE"

MATERIAL_ID=$(echo "$CREATE_MATERIAL" | sed '$d' | python3 -c "import sys,json; print(json.load(sys.stdin)['id'])" 2>/dev/null || echo "")

HTTP_CODE=$(curl -s -o /dev/null -w "%{http_code}" "$API_URL/materials/$MATERIAL_ID" \
  -H "Authorization: Bearer $TOKEN" \
  -H 'Content-Type: application/json' \
  -X PATCH \
  -d '{"currentStock":80}')
assert_status "Update Material" 200 "$HTTP_CODE"

CREATE_INVOICE=$(curl -s -w "\n%{http_code}" "$API_URL/invoices" \
  -H "Authorization: Bearer $TOKEN" \
  -H 'Content-Type: application/json' \
  -d "{\"invoiceNumber\":\"FTR-TEST-001\",\"dentistId\":\"$DENTIST_ID\",\"taxRate\":20,\"items\":[{\"description\":\"Test Kron\",\"quantity\":1,\"unitPrice\":2500}]}")
HTTP_CODE=$(echo "$CREATE_INVOICE" | tail -1)
assert_status "Create Invoice" 201 "$HTTP_CODE"

INVOICE_ID=$(echo "$CREATE_INVOICE" | sed '$d' | python3 -c "import sys,json; print(json.load(sys.stdin)['id'])" 2>/dev/null || echo "")

HTTP_CODE=$(curl -s -o /dev/null -w "%{http_code}" "$API_URL/invoices/$INVOICE_ID" \
  -H "Authorization: Bearer $TOKEN" \
  -H 'Content-Type: application/json' \
  -X PATCH \
  -d '{"status":"sent"}')
assert_status "Update Invoice" 200 "$HTTP_CODE"

HTTP_CODE=$(curl -s -o /dev/null -w "%{http_code}" "$API_URL/orders/$ORDER_ID" \
  -H "Authorization: Bearer $TOKEN" \
  -H 'Content-Type: application/json' \
  -X PATCH \
  -d '{"status":"delivered"}')
assert_status "Update Order Status" 200 "$HTTP_CODE"

HTTP_CODE=$(curl -s -o /dev/null -w "%{http_code}" "$API_URL/invoices/$INVOICE_ID" \
  -H "Authorization: Bearer $TOKEN" \
  -X DELETE)
assert_status "Delete Invoice" 200 "$HTTP_CODE"

HTTP_CODE=$(curl -s -o /dev/null -w "%{http_code}" "$API_URL/materials/$MATERIAL_ID" \
  -H "Authorization: Bearer $TOKEN" \
  -X DELETE)
assert_status "Delete Material" 200 "$HTTP_CODE"

HTTP_CODE=$(curl -s -o /dev/null -w "%{http_code}" "$API_URL/orders/$ORDER_ID" \
  -H "Authorization: Bearer $TOKEN" \
  -X DELETE)
assert_status "Delete Order" 200 "$HTTP_CODE"

HTTP_CODE=$(curl -s -o /dev/null -w "%{http_code}" "$API_URL/dentists/$DENTIST_ID" \
  -H "Authorization: Bearer $TOKEN" \
  -X DELETE)
assert_status "Delete Dentist" 200 "$HTTP_CODE"

echo ""
echo "Results: $PASS passed, $FAIL failed"
if [ "$FAIL" -gt 0 ]; then
  exit 1
fi

<!DOCTYPE html>
<html>
<head>
    <title>Partner Authentication Test</title>
    <style>
        body { font-family: Arial; padding: 20px; }
        .info { background: #e3f2fd; padding: 15px; margin: 10px 0; border-left: 4px solid #2196F3; }
        .success { background: #e8f5e9; padding: 15px; margin: 10px 0; border-left: 4px solid #4CAF50; }
        .error { background: #ffebee; padding: 15px; margin: 10px 0; border-left: 4px solid #f44336; }
        pre { background: #f5f5f5; padding: 10px; overflow-x: auto; }
        button { background: #2196F3; color: white; padding: 10px 20px; border: none; cursor: pointer; margin: 5px; }
        button:hover { background: #1976D2; }
    </style>
</head>
<body>
    <h1>🔍 Partner Authentication Debugger</h1>
    
    <h2>Step 1: Check LocalStorage</h2>
    <div id="localStorage-check" class="info">
        <strong>Checking localStorage...</strong>
        <pre id="localStorage-data"></pre>
    </div>

    <h2>Step 2: Test API Call (Unauthenticated)</h2>
    <button onclick="testPublicAPI()">Test Public API</button>
    <div id="public-result"></div>

    <h2>Step 3: Test API Call (Authenticated)</h2>
    <button onclick="testAuthenticatedAPI()">Test Authenticated API</button>
    <div id="auth-result"></div>

    <h2>Step 4: Test Partner-Specific Authenticated API</h2>
    <button onclick="testPartnerAuthAPI()">Test Partner Auth API</button>
    <div id="partner-result"></div>

    <script>
        // Check localStorage
        const partnerToken = localStorage.getItem('partner_token');
        const userType = localStorage.getItem('user_type');
        const partnerData = localStorage.getItem('partner_data');
        
        document.getElementById('localStorage-data').textContent = `
partner_token: ${partnerToken ? '✅ EXISTS (length: ' + partnerToken.length + ')' : '❌ MISSING'}
user_type: ${userType || '❌ MISSING'}
partner_data: ${partnerData ? '✅ EXISTS' : '❌ MISSING'}

Full partner_token: ${partnerToken || 'N/A'}

Parsed partner_data:
${partnerData ? JSON.stringify(JSON.parse(partnerData), null, 2) : 'N/A'}
        `;

        async function testPublicAPI() {
            const result = document.getElementById('public-result');
            result.innerHTML = '<div class="info">Loading...</div>';
            
            try {
                const response = await fetch('http://localhost:8000/api/immersion-opportunities', {
                    headers: {
                        'Accept': 'application/json',
                        'Content-Type': 'application/json'
                    }
                });
                
                const data = await response.json();
                
                result.innerHTML = `
                    <div class="success">
                        <strong>✅ Public API Success</strong>
                        <pre>${JSON.stringify({
                            status: response.status,
                            count: data.data?.length || 0,
                            opportunities: data.data?.slice(0, 3) || []
                        }, null, 2)}</pre>
                    </div>
                `;
            } catch (error) {
                result.innerHTML = `
                    <div class="error">
                        <strong>❌ Public API Error</strong>
                        <pre>${error.message}</pre>
                    </div>
                `;
            }
        }

        async function testAuthenticatedAPI() {
            const result = document.getElementById('auth-result');
            result.innerHTML = '<div class="info">Loading...</div>';
            
            if (!partnerToken) {
                result.innerHTML = '<div class="error"><strong>❌ No partner_token found!</strong><br>Please log in first.</div>';
                return;
            }
            
            try {
                const response = await fetch('http://localhost:8000/api/immersion-opportunities/authenticated', {
                    headers: {
                        'Accept': 'application/json',
                        'Content-Type': 'application/json',
                        'Authorization': `Bearer ${partnerToken}`
                    }
                });
                
                if (response.status === 401) {
                    const data = await response.json();
                    result.innerHTML = `
                        <div class="error">
                            <strong>❌ 401 Unauthorized</strong>
                            <p>Your token is invalid or expired. Please log out and log back in.</p>
                            <pre>${JSON.stringify(data, null, 2)}</pre>
                        </div>
                    `;
                    return;
                }
                
                const data = await response.json();
                
                result.innerHTML = `
                    <div class="success">
                        <strong>✅ Authenticated API Success</strong>
                        <pre>${JSON.stringify({
                            status: response.status,
                            count: data.data?.length || 0,
                            opportunities: data.data?.map(o => ({
                                id: o.id,
                                company_name: o.company_name,
                                position: o.position,
                                approval_status: o.approval_status,
                                partner_id: o.partner_id
                            })) || []
                        }, null, 2)}</pre>
                    </div>
                `;
            } catch (error) {
                result.innerHTML = `
                    <div class="error">
                        <strong>❌ Authenticated API Error</strong>
                        <pre>${error.message}</pre>
                    </div>
                `;
            }
        }

        async function testPartnerAuthAPI() {
            const result = document.getElementById('partner-result');
            result.innerHTML = '<div class="info">Loading...</div>';
            
            if (!partnerToken) {
                result.innerHTML = '<div class="error"><strong>❌ No partner_token found!</strong><br>Please log in first.</div>';
                return;
            }
            
            try {
                // Test the partner/user endpoint to verify who we are
                const userResponse = await fetch('http://localhost:8000/api/partner/user', {
                    headers: {
                        'Accept': 'application/json',
                        'Content-Type': 'application/json',
                        'Authorization': `Bearer ${partnerToken}`
                    }
                });
                
                const userData = await userResponse.json();
                
                result.innerHTML = `
                    <div class="success">
                        <strong>✅ Authenticated User Info</strong>
                        <pre>${JSON.stringify(userData, null, 2)}</pre>
                    </div>
                `;
            } catch (error) {
                result.innerHTML = `
                    <div class="error">
                        <strong>❌ Partner Auth Error</strong>
                        <pre>${error.message}</pre>
                    </div>
                `;
            }
        }
    </script>
</body>
</html>


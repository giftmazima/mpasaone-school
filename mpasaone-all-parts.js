// MpasaOne - Part 1: Name check + Pending Approval
// Rule: If name matches a deleted teacher name, even with different number,
// account becomes PENDING. Only Admin can approve.
// Same for new Admin registration.

function normalizeName(name) {
  return name.trim().toLowerCase().replace(/\s+/g, ' ');
}

// When Admin deletes a teacher
function deleteTeacher(teacher) {
  let deleted = JSON.parse(localStorage.getItem('deleted_names') || '[]');
  let n = normalizeName(teacher.name);
  if (!deleted.includes(n)) {
    deleted.push(n);
  }
  localStorage.setItem('deleted_names', JSON.stringify(deleted));
  // then remove teacher from users list in your existing code
}

// When someone registers
function checkRegistration(name, role) {
  let deleted = JSON.parse(localStorage.getItem('deleted_names') || '[]');
  let n = normalizeName(name);

  if (deleted.includes(n)) {
    return 'pending';
  }
  if (role === 'admin') {
    return 'pending';
  }
  return 'active';
}

// Example use on register:
function registerUser(name, phone, role) {
  let status = checkRegistration(name, role);

  let newUser = {
    name: name,
    phone: phone,
    role: role,
    status: status
  };

  // save newUser in your existing users list here

  if (status === 'pending') {
    alert('Account created. Wait for Admin approval.');
  } else {
    alert('Account created. You can log in.');
  }

  return newUser;
}

// Block login if pending - add this in your login code:
function canLogin(user) {
  if (user.status === 'pending') {
    alert('Not approved yet. Contact Admin.');
    return false;
  }
  return true;
}


// MpasaOne - Part 2: Admin Approvals Screen
// Only Admin sees this. Headteacher/Deputy/Teacher do NOT see it.
// Shows pending accounts: deleted name re-registered, and new Admin names.

function showApprovals(currentUser, users) {
  // users = your full users list
  if (currentUser.role !== 'admin') return '';

  let pending = users.filter(u => u.status === 'pending');

  if (pending.length === 0) {
    return '<div class="card"><h3>Approvals</h3><p>No pending accounts.</p></div>';
  }

  let html = '<div class="card"><h3>Approvals (' + pending.length + ')</h3>';

  pending.forEach(function(u) {
    html += `
      <div style="border:1px solid #ddd;padding:10px;margin:8px 0;border-radius:8px">
        <b>${u.name}</b><br>
        Phone: ${u.phone}<br>
        Role: ${u.role}<br><br>
        <button onclick="approveUser('${u.phone}')">Approve</button>
        <button onclick="rejectUser('${u.phone}')" style="background:#c0392b;color:#fff">Reject</button>
      </div>
    `;
  });

  html += '</div>';
  return html;
}

function approveUser(phone) {
  let users = JSON.parse(localStorage.getItem('users') || '[]');
  let user = users.find(u => u.phone === phone);
  if (!user) return;

  user.status = 'active';
  localStorage.setItem('users', JSON.stringify(users));

  alert(user.name + ' approved. They can now log in.');
  location.reload();
}

function rejectUser(phone) {
  if (!confirm('Reject and delete this account?')) return;

  let users = JSON.parse(localStorage.getItem('users') || '[]');
  users = users.filter(u => u.phone !== phone);
  localStorage.setItem('users', JSON.stringify(users));

  alert('Account rejected.');
  location.reload();
}

// How to use on Admin dashboard:
// document.getElementById('approvalsBox').innerHTML = showApprovals(currentUser, users);
//
// Add this empty box in Admin dashboard HTML:
// <div id="approvalsBox"></div>


// PART 3: Teacher number = Parent auto-link
function linkLearnerToGuardian(learner, users){
  let teacher = users.find(u=>u.role==='teacher' && u.phone===learner.guardianPhone);
  if(teacher){
    teacher.isGuardian=true;
    teacher.children=teacher.children||[];
    if(!teacher.children.includes(learner.name)) teacher.children.push(learner.name);
    localStorage.setItem('users',JSON.stringify(users));
    return {type:'teacher-parent',user:teacher};
  }
  let parent = users.find(u=>u.phone===learner.guardianPhone);
  if(!parent){
    parent={name:learner.guardianName,phone:learner.guardianPhone,role:'parent',status:'active',children:[learner.name]};
    users.push(parent);
  } else {
    parent.children=parent.children||[];
    if(!parent.children.includes(learner.name)) parent.children.push(learner.name);
  }
  localStorage.setItem('users',JSON.stringify(users));
  return {type:'parent',user:parent};
}
function showMyChildren(currentUser){
  if(!currentUser.children||!currentUser.children.length) return '';
  let html='<div class="card"><h3>My Children</h3>';
  currentUser.children.forEach(c=>{html+='<p>'+c+'</p>';});
  return html+'</div>';
}
// Connect in index.html before </body>:
// <script src="mpasaone-all-parts.js"></script>

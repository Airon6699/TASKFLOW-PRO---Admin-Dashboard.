
const $ = id => document.getElementById(id);
const make = (tag, cls = "", text = "") => {
    const n = document.createElement(tag);
    n.className = cls;
    n.textContent = text;
    return n;
};

const load = key => JSON.parse(localStorage.getItem(key) || "null");

let projects = load("tfProjects") || [
    {id:1,name:"Website Redesign",description:"Redesign the company website.",color:"#a855f7"},
    {id:2,name:"Mobile Application",description:"Develop a modern mobile application.",color:"#3b82f6"},
    {id:3,name:"Marketing Campaign",description:"Plan a new marketing campaign.",color:"#f59e0b"}
];

let tasks = load("tfTasks") || [
    {id:1,name:"Design homepage",project:1,status:"In Progress",priority:"High",date:"2026-12-20"},
    {id:2,name:"Build navigation",project:1,status:"Todo",priority:"Medium",date:"2026-12-22"},
    {id:3,name:"Create login screen",project:2,status:"Completed",priority:"Low",date:"2026-12-15"},
    {id:4,name:"Research audience",project:3,status:"In Progress",priority:"High",date:"2026-12-25"}
];

let members = load("tfMembers") || [
    {id:1,name:"Alex Morgan",email:"alex@example.com",role:"Administrator"},
    {id:2,name:"Daniel Smith",email:"daniel@example.com",role:"Developer"},
    {id:3,name:"Emma Wilson",email:"emma@example.com",role:"Designer"}
];

let messages = load("tfMessages") || [
    {id:1,text:"Welcome to the new workspace!",date:"December 15, 2026"},
    {id:2,text:"Website redesign project is ready.",date:"December 16, 2026"}
];

let editProject = null;
let editTask = null;
let search = "";
let timer;

function save() {
    ["tfProjects","tfTasks","tfMembers","tfMessages"].forEach((key,i) => {
        localStorage.setItem(key,JSON.stringify([projects,tasks,members,messages][i]));
    });
}

function toast(text) {
    $("toastText").textContent = text;
    $("toast").classList.add("show");
    clearTimeout(timer);
    timer = setTimeout(() => $("toast").classList.remove("show"),2500);
}

function showPage(name) {
    document.querySelectorAll(".page").forEach(p => p.classList.toggle("active",p.id === name));
    document.querySelectorAll(".nav-link").forEach(a => a.classList.toggle("active",a.dataset.page === name));
    $("pageTitle").textContent = name.charAt(0).toUpperCase() + name.slice(1);
    history.replaceState(null,"","#"+name);
    render(name);
}

function stat(name,value,ico,color) {
    const card = make("article","stat-card");
    const top = make("div","stat-top",name);
    const symbol = make("div","stat-icon "+color);
    symbol.append(make("i",ico));
    top.append(symbol);
    card.append(top,make("h2","",value));
    return card;
}

function progress(name,value,color) {
    const item = make("div","progress-item");
    const top = make("div");
    top.append(make("strong","",name),make("small","",value+"%"));
    const track = make("div","progress-track");
    const bar = make("span");
    bar.style.width = value+"%";
    if(color) bar.style.background = color;
    track.append(bar);
    item.append(top,track);
    return item;
}

function action(text,type,id) {
    const b = make("button","",text);
    b.type = "button";
    b.dataset.action = type;
    b.dataset.id = id;
    return b;
}

function createTable(headers,rows) {
    const table = make("table","data-table");
    const head = make("thead");
    const tr = make("tr");
    headers.forEach(h => tr.append(make("th","",h)));
    head.append(tr);
    const body = make("tbody");

    rows.forEach(row => {
        const line = make("tr");
        row.forEach(value => {
            const cell = make("td");
            if(value instanceof Node) cell.append(value);
            else cell.textContent = value;
            line.append(cell);
        });
        body.append(line);
    });

    table.append(head,body);
    return table;
}

function chart(container,values,labels) {
    container.replaceChildren();
    values.forEach((value,i) => {
        const col = make("div","chart-column");
        const bar = make("div","chart-bar");
        bar.style.height = value+"%";
        col.append(bar,make("small","",labels[i]));
        container.append(col);
    });
}

function dashboard() {
    const completed = tasks.filter(t => t.status === "Completed").length;
    const active = tasks.filter(t => t.status === "In Progress").length;
    const high = tasks.filter(t => t.priority === "High").length;

    $("dashboardStats").replaceChildren(
        stat("Projects",projects.length,"fa-solid fa-folder","violet-icon"),
        stat("Total tasks",tasks.length,"fa-solid fa-list-check","blue-icon"),
        stat("Completed",completed,"fa-solid fa-check","green-icon"),
        stat("High priority",high,"fa-solid fa-fire","orange-icon")
    );

    chart($("activityChart"),[35,65,45,80,55,90,70],["Mon","Tue","Wed","Thu","Fri","Sat","Sun"]);

    const list = $("projectProgress");
    list.replaceChildren();

    projects.forEach(p => {
        const items = tasks.filter(t => t.project === p.id);
        const done = items.filter(t => t.status === "Completed").length;
        list.append(progress(p.name,items.length ? Math.round(done/items.length*100) : 0,p.color));
    });

    const rows = tasks.slice(-5).reverse().map(t => [
        t.name,
        projects.find(p => p.id === t.project)?.name || "Unknown",
        t.status,
        t.priority
    ]);

    $("recentTasks").replaceChildren(createTable(["Task","Project","Status","Priority"],rows));
}

function projectPage() {
    $("projectStats").replaceChildren(
        stat("Projects",projects.length,"fa-solid fa-folder","violet-icon"),
        stat("Tasks",tasks.length,"fa-solid fa-list-check","blue-icon"),
        stat("Completed",tasks.filter(t => t.status === "Completed").length,"fa-solid fa-check","green-icon"),
        stat("Active projects",projects.filter(p => tasks.some(t => t.project === p.id && t.status !== "Completed")).length,"fa-solid fa-bolt","orange-icon")
    );

    const list = $("projectsList");
    list.replaceChildren();

    projects.filter(p => p.name.toLowerCase().includes(search)).forEach(p => {
        const items = tasks.filter(t => t.project === p.id);
        const done = items.filter(t => t.status === "Completed").length;
        const percent = items.length ? Math.round(done/items.length*100) : 0;
        const card = make("article","project-card");
        const top = make("div","project-card-top");
        const color = make("div","project-color");
        color.style.background = p.color;

        const buttons = make("div","row-actions");
        buttons.append(action("Edit","edit-project",p.id),action("×","delete-project",p.id));
        top.append(color,buttons);

        const meta = make("div","project-meta");
        meta.append(make("span","",items.length+" tasks"),make("span","",percent+"% completed"));
        card.append(top,make("h3","",p.name),make("p","",p.description),progress("Progress",percent,p.color),meta);
        list.append(card);
    });
}

function taskPage() {
    const status = $("taskFilter").value;
    const priority = $("taskPriorityFilter").value;

    const filtered = tasks.filter(t =>
        (t.name+" "+(t.description || "")).toLowerCase().includes(search) &&
        (status === "all" || t.status === status) &&
        (priority === "all" || t.priority === priority)
    );

    const rows = filtered.map(t => {
        const buttons = make("div","row-actions");
        buttons.append(action("Edit","edit-task",t.id),action("×","delete-task",t.id));
        return [
            t.name,
            projects.find(p => p.id === t.project)?.name || "Unknown",
            t.status,
            t.priority,
            t.date || "—",
            buttons
        ];
    });

    $("tasksTable").replaceChildren(createTable(["Task","Project","Status","Priority","Due date","Actions"],rows));
}

function teamPage() {
    $("teamStats").replaceChildren(
        stat("Members",members.length,"fa-solid fa-users","violet-icon"),
        stat("Administrators",members.filter(m => m.role === "Administrator").length,"fa-solid fa-shield","blue-icon"),
        stat("Developers",members.filter(m => m.role === "Developer").length,"fa-solid fa-code","green-icon"),
        stat("Designers",members.filter(m => m.role === "Designer").length,"fa-solid fa-pen-ruler","orange-icon")
    );

    const list = $("teamList");
    list.replaceChildren();

    members.filter(m => (m.name+" "+m.email).toLowerCase().includes(search)).forEach(m => {
        const card = make("article","team-card");
        const avatar = make("div","team-avatar",m.name.charAt(0).toUpperCase());
        const remove = make("div","row-actions");
        remove.style.justifyContent = "center";
        remove.style.marginTop = "15px";
        remove.append(action("Remove","delete-member",m.id));
        card.append(avatar,make("h3","",m.name),make("p","",m.email),make("span","status status-in-progress",m.role),remove);
        list.append(card);
    });
}

function analyticsPage() {
    const done = tasks.filter(t => t.status === "Completed").length;
    const percent = tasks.length ? Math.round(done/tasks.length*100) : 0;

    $("analyticsStats").replaceChildren(
        stat("Completion",percent+"%","fa-solid fa-chart-line","violet-icon"),
        stat("Completed",done,"fa-solid fa-check","green-icon"),
        stat("In progress",tasks.filter(t => t.status === "In Progress").length,"fa-solid fa-spinner","blue-icon"),
        stat("Pending",tasks.filter(t => t.status === "Todo").length,"fa-solid fa-clock","orange-icon")
    );

    chart($("analyticsChart"),[25,45,38,65,50,78,90,62,85,72,95,80],["1","2","3","4","5","6","7","8","9","10","11","12"]);

    $("taskDistribution").replaceChildren();
    ["Todo","In Progress","Completed"].forEach(s => {
        const count = tasks.filter(t => t.status === s).length;
        $("taskDistribution").append(progress(s,tasks.length ? Math.round(count/tasks.length*100) : 0));
    });

    $("priorityOverview").replaceChildren();
    ["High","Medium","Low"].forEach(s => {
        const count = tasks.filter(t => t.priority === s).length;
        $("priorityOverview").append(progress(s,tasks.length ? Math.round(count/tasks.length*100) : 0));
    });
}

function messagePage() {
    const list = $("messagesList");
    list.replaceChildren();

    messages.filter(m => m.text.toLowerCase().includes(search)).forEach(m => {
        const item = make("div","message-item");
        item.append(make("strong","","Workspace User"),make("p","",m.text),make("small","",m.date));
        list.append(item);
    });
}

function calendarPage() {
    const list = make("div","calendar-list");

    tasks.filter(t => t.date).sort((a,b) => a.date.localeCompare(b.date)).forEach(t => {
        const date = new Date(t.date+"T00:00:00");
        const item = make("div","calendar-item");
        const day = make("div","calendar-date",String(date.getDate()).padStart(2,"0"));
        const info = make("div");
        info.append(make("strong","",t.name),make("small","",t.date+" · "+t.status));
        item.append(day,info);
        list.append(item);
    });

    $("calendarContent").replaceChildren(list);
}

function render(name) {
    const pages = {
        dashboard,
        projects:projectPage,
        tasks:taskPage,
        team:teamPage,
        analytics:analyticsPage,
        messages:messagePage,
        calendar:calendarPage
    };

    if(pages[name]) pages[name]();
    updateProjectSelect();
}

function updateProjectSelect() {
    const select = $("taskProject");
    const selected = select.value;
    select.replaceChildren();

    projects.forEach(p => {
        const option = make("option","",p.name);
        option.value = p.id;
        select.append(option);
    });

    if(projects.some(p => String(p.id) === selected)) select.value = selected;
}

function openModal(id) {
    $(id).classList.add("show");
}

function closeModal(id) {
    $(id).classList.remove("show");
}

function saveProject(data) {
    if(editProject) {
        const p = projects.find(p => p.id === editProject);
        if(p) Object.assign(p,data);
    } else {
        projects.push({...data,id:Date.now()});
    }

    editProject = null;
    save();
    render("projects");
    dashboard();
    toast("Project saved");
}

function saveTask(data) {
    if(editTask) {
        const t = tasks.find(t => t.id === editTask);
        if(t) Object.assign(t,data);
    } else {
        tasks.push({...data,id:Date.now()});
    }

    editTask = null;
    save();
    render("tasks");
    dashboard();
    toast("Task saved");
}

$("projectForm").addEventListener("submit",e => {
    e.preventDefault();
    saveProject({
        name:$("projectName").value.trim(),
        description:$("projectDescription").value.trim(),
        color:$("projectColor").value
    });
    closeModal("projectModal");
    e.target.reset();
});

$("taskForm").addEventListener("submit",e => {
    e.preventDefault();
    if(!projects.length) return toast("Create a project first");

    saveTask({
        name:$("taskName").value.trim(),
        description:$("taskDescription").value.trim(),
        project:Number($("taskProject").value),
        status:$("taskStatus").value,
        priority:$("taskPriority").value,
        date:$("taskDate").value
    });

    closeModal("taskModal");
    e.target.reset();
});

$("memberForm").addEventListener("submit",e => {
    e.preventDefault();
    members.push({
        id:Date.now(),
        name:$("memberName").value.trim(),
        email:$("memberEmail").value.trim(),
        role:$("memberRole").value
    });
    save();
    render("team");
    closeModal("memberModal");
    e.target.reset();
    toast("Member added");
});

$("messageForm").addEventListener("submit",e => {
    e.preventDefault();
    messages.unshift({
        id:Date.now(),
        text:$("messageText").value.trim(),
        date:new Date().toLocaleDateString()
    });
    save();
    render("messages");
    closeModal("messageModal");
    e.target.reset();
    toast("Message saved");
});

document.addEventListener("click",e => {
    const nav = e.target.closest("[data-page]");
    if(nav) {
        e.preventDefault();
        showPage(nav.dataset.page);
    }

    const opener = e.target.closest("[data-open]");
    if(opener) {
        const id = opener.dataset.open;
        if(id === "projectModal") {
            editProject = null;
            $("projectForm").reset();
            $("projectModalTitle").textContent = "Create project";
        }
        if(id === "taskModal") {
            editTask = null;
            $("taskForm").reset();
            updateProjectSelect();
            $("taskModalTitle").textContent = "Create task";
        }
        openModal(id);
    }

    const closer = e.target.closest("[data-close]");
    if(closer) closeModal(closer.dataset.close);

    const actionBtn = e.target.closest("[data-action]");
    if(!actionBtn) return;

    const id = Number(actionBtn.dataset.id);
    const type = actionBtn.dataset.action;

    if(type === "edit-project") {
        const p = projects.find(p => p.id === id);
        if(!p) return;
        editProject = id;
        $("projectName").value = p.name;
        $("projectDescription").value = p.description;
        $("projectColor").value = p.color;
        $("projectModalTitle").textContent = "Edit project";
        openModal("projectModal");
    }

    if(type === "delete-project" && confirm("Delete project and its tasks?")) {
        projects = projects.filter(p => p.id !== id);
        tasks = tasks.filter(t => t.project !== id);
        save();
        render("projects");
        dashboard();
        toast("Project deleted");
    }

    if(type === "edit-task") {
        const t = tasks.find(t => t.id === id);
        if(!t) return;
        editTask = id;
        updateProjectSelect();
        $("taskName").value = t.name;
        $("taskDescription").value = t.description || "";
        $("taskProject").value = t.project;
        $("taskStatus").value = t.status;
        $("taskPriority").value = t.priority;
        $("taskDate").value = t.date || "";
        $("taskModalTitle").textContent = "Edit task";
        openModal("taskModal");
    }

    if(type === "delete-task" && confirm("Delete this task?")) {
        tasks = tasks.filter(t => t.id !== id);
        save();
        render("tasks");
        dashboard();
        toast("Task deleted");
    }

    if(type === "delete-member" && confirm("Remove this member?")) {
        members = members.filter(m => m.id !== id);
        save();
        render("team");
        toast("Member removed");
    }
});

document.querySelectorAll(".modal").forEach(modal => {
    modal.addEventListener("click",e => {
        if(e.target === modal) closeModal(modal.id);
    });
});

$("searchInput").addEventListener("input",e => {
    search = e.target.value.toLowerCase().trim();
    const page = document.querySelector(".page.active");
    if(page) render(page.id);
});

$("taskFilter").addEventListener("change",() => render("tasks"));
$("taskPriorityFilter").addEventListener("change",() => render("tasks"));

function toggleTheme() {
    document.body.classList.toggle("light");
    const light = document.body.classList.contains("light");
    $("themeBtn").querySelector("i").className = light ? "fa-solid fa-sun" : "fa-regular fa-moon";
    localStorage.setItem("tfTheme",light ? "light" : "dark");
}

$("themeBtn").addEventListener("click",toggleTheme);
$("settingsTheme").addEventListener("click",toggleTheme);
$("notificationBtn").addEventListener("click",() => toast("You are all caught up!"));
$("upgradeBtn").addEventListener("click",() => toast("More features coming soon"));

$("exportData").addEventListener("click",() => {
    const data = {projects,tasks,members,messages};
    const file = new Blob([JSON.stringify(data,null,2)],{type:"application/json"});
    const url = URL.createObjectURL(file);
    const link = make("a");
    link.href = url;
    link.download = "taskflow-backup.json";
    link.click();
    URL.revokeObjectURL(url);
    toast("Backup exported");
});

$("resetData").addEventListener("click",() => {
    if(!confirm("Reset all workspace data?")) return;
    ["tfProjects","tfTasks","tfMembers","tfMessages"].forEach(k => localStorage.removeItem(k));
    location.reload();
});

document.addEventListener("keydown",e => {
    if((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        $("searchInput").focus();
    }
    if(e.key === "Escape") {
        document.querySelectorAll(".modal.show").forEach(m => closeModal(m.id));
    }
});

if(localStorage.getItem("tfTheme") === "light") {
    document.body.classList.add("light");
    $("themeBtn").querySelector("i").className = "fa-solid fa-sun";
}

const initialPage = location.hash.slice(1);
showPage(document.getElementById(initialPage) ? initialPage : "dashboard");

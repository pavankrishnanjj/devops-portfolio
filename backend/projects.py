"""Project data shown on the site. Edit this list to change the page."""

PROJECTS = [
    {
        "name": "Skippr",
        "status": "Live",
        "summary": "Android app for students at my college. It reads real attendance "
        "from the college portal, plans leaves and tracks duty leave. "
        "More than 100 students use it.",
        "tech": ["Android", "AI"],
        "link": "https://getskippr.vercel.app/",
    },
    {
        "name": "Kazhicho",
        "status": "In progress",
        "summary": "An assistant that takes canteen orders by voice or text, "
        "and guides people who haven't decided what to eat.",
        "tech": ["AI"],
        "link": None,
    },
    {
        "name": "MERN to-do app",
        "status": "Live",
        "summary": "A full-stack to-do list with a React frontend, an Express API "
        "and a MongoDB database, each hosted separately.",
        "tech": ["React", "Node", "MongoDB"],
        "link": "https://mern-todo-app-weld-seven.vercel.app/",
    },
    {
        "name": "This website",
        "status": "Live",
        "summary": "A React frontend and a Flask API in two Docker containers. "
        "Every push to main rebuilds both and updates the server.",
        "tech": ["React", "Python", "Docker", "AWS"],
        "link": "https://github.com/pavankrishnanjj/devops-portfolio",
    },
]

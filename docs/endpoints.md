Toutes les routes backend seront préfixées par /api :


🔘Auth & Profil :

POST /auth/register, POST /auth/login, POST /auth/logout

POST /auth/forgot-password, POST /auth/reset-password

GET /users/me, PATCH /users/me


🔘Projets & Membres :

GET /projects, POST /projects, GET /projects/:id, PATCH /projects/:id, DELETE /projects/:id

GET /projects/:id/members, POST /projects/:id/members, DELETE /projects/:id/members/:userId


🔘Tickets & Commentaires :

GET /projects/:id/tickets, POST /projects/:id/tickets

GET /tickets/:id, PATCH /tickets/:id, PATCH /tickets/:id/status, PUT /tickets/:id/assignees, DELETE /tickets/:id

GET /tickets/:id/comments, POST /tickets/:id/comments, PATCH /comments/:id, DELETE /comments/:id


🔘Activité & Notifications (MongoDB) :

GET /projects/:id/activity, GET /notifications
Action	                               Propriétaire             Admin  	Équipe    Auteur / créateur
Créer un projet	                 tout utilisateur connecté			
Modifier un projet	                            ✅       	   ✅	   ❌	
Supprimer un projet	                            ✅ (créateur)   ❌	   ❌	
Ajouter un admin	                            ✅	           ❌	   ❌	
Ajouter un membre équipe	                    ✅	           ✅       ❌
Créer / assigner un ticket	                    ✅	           ✅	   ✅	
Modifier un ticket	                            ✅	           ✅       ✅	
Supprimer un ticket				                                               seulement le créateur
Lire les commentaires	                        ✅              ✅       ✅	
Créer un commentaire	                        ✅	           ✅	   ✅	
Modifier / supprimer un commentaire				                                seulement l'auteur

🔘Rôle Équipe (TEAM) : géré comme un niveau d'autorisation dans la table d'association project_members (OWNER, ADMIN, TEAM).

🔘Assignation : un ticket ne peut être assigné qu'à des utilisateurs déjà membres du projet.

🔘Intégrité et suppression : supprimer un projet supprime en cascade (ON DELETE CASCADE) ses tickets, ses assignations et ses commentaires. Un utilisateur ayant publié des commentaires ne peut pas être supprimé directement (ON DELETE RESTRICT)
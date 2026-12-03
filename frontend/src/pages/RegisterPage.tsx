import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import { Link, useNavigate } from 'react-router-dom';
import { toast } from 'sonner';
import { z } from 'zod';
import { getErrorMessage } from '@/api/client';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { useAuth } from '@/context/AuthContext';

const schema = z
  .object({
    firstName: z.string().trim().min(1, 'Le prénom est obligatoire'),
    lastName: z.string().trim().min(1, 'Le nom est obligatoire'),
    phone: z.string().regex(/^\+?[0-9\s-]{8,20}$/, 'Numéro de téléphone invalide'),
    email: z.string().email('Email invalide'),
    password: z.string().min(8, 'Au moins 8 caractères').max(72, 'Au plus 72 caractères'),
    confirmPassword: z.string(),
  })
  .refine((v) => v.password === v.confirmPassword, {
    path: ['confirmPassword'],
    message: 'Les mots de passe ne correspondent pas',
  });
type FormValues = z.infer<typeof schema>;

const fields = [
  { name: 'firstName', label: 'Prénom', type: 'text', autoComplete: 'given-name' },
  { name: 'lastName', label: 'Nom', type: 'text', autoComplete: 'family-name' },
  { name: 'phone', label: 'Téléphone', type: 'tel', autoComplete: 'tel' },
  { name: 'email', label: 'Email', type: 'email', autoComplete: 'email' },
  { name: 'password', label: 'Mot de passe', type: 'password', autoComplete: 'new-password' },
  { name: 'confirmPassword', label: 'Confirmer le mot de passe', type: 'password', autoComplete: 'new-password' },
] as const;

export default function RegisterPage() {
  const { register: registerUser } = useAuth();
  const navigate = useNavigate();

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<FormValues>({ resolver: zodResolver(schema) });

  const onSubmit = async (values: FormValues) => {
    try {
      await registerUser({
        firstName: values.firstName,
        lastName: values.lastName,
        phone: values.phone,
        email: values.email,
        password: values.password,
      });
      toast.success('Compte créé, bienvenue !');
      navigate('/projects', { replace: true });
    } catch (error) {
      toast.error(getErrorMessage(error));
    }
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle>Créer un compte</CardTitle>
        <CardDescription>Tous les champs sont obligatoires.</CardDescription>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4" noValidate>
          {fields.map((f) => (
            <div key={f.name} className="space-y-2">
              <Label htmlFor={f.name}>{f.label}</Label>
              <Input id={f.name} type={f.type} autoComplete={f.autoComplete} {...register(f.name)} />
              {errors[f.name] && <p className="text-sm text-destructive">{errors[f.name]?.message}</p>}
            </div>
          ))}
          <Button type="submit" className="w-full" disabled={isSubmitting}>
            {isSubmitting ? 'Création…' : "S'inscrire"}
          </Button>
        </form>
        <p className="mt-4 text-center text-sm">
          Déjà un compte ? <Link to="/login" className="underline">Se connecter</Link>
        </p>
      </CardContent>
    </Card>
  );
}
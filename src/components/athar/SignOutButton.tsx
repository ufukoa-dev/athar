import { useQueryClient } from '@tanstack/react-query';
import { useNavigate } from '@tanstack/react-router';
import { LogOut } from 'lucide-react';
import { supabase } from '@/integrations/supabase/client';
import { Button } from '@/components/ui/button';
export function SignOutButton({iconOnly=false}:{iconOnly?:boolean}){const client=useQueryClient();const navigate=useNavigate();return <Button variant="ghost" size={iconOnly?'icon':'default'} aria-label="خروج" title="خروج" onClick={async()=>{await client.cancelQueries();client.clear();await supabase.auth.signOut();await navigate({to:'/auth',replace:true});}}><LogOut/>{!iconOnly&&'خروج'}</Button>;}

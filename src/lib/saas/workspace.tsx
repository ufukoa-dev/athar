import { createContext, useContext, type ReactNode } from 'react';
import { queryOptions, useSuspenseQuery } from '@tanstack/react-query';
import { getWorkspace } from './workspace.functions';
import { emptyProfile, schemas, monthlyCashflow, type Kind, type Entity, type Profile } from './domain';
export const workspaceOptions=queryOptions({queryKey:['workspace'],queryFn:()=>getWorkspace(),staleTime:0});
function derive(result:Awaited<ReturnType<typeof getWorkspace>>) {
 function rows<K extends Kind>(kind:K):Entity<K>[] {
  return result.records.filter(r=>r.kind===kind).flatMap(r=>{const parsed=schemas[kind].safeParse(r.data);return parsed.success ? [{...parsed.data,id:r.id} as unknown as Entity<K>] : [];});
 }
 const preferences=result.profile.preferences;
 const safePreferences=preferences && typeof preferences==='object' && !Array.isArray(preferences) ? preferences : {};
 const profile={...emptyProfile,...safePreferences,fullName:result.profile.display_name} as Profile;
 const transactions=rows('transaction');
 return {profile,ventures:rows('venture'),collaborators:rows('collaborator'),tooling:rows('tool'),transactions,milestones:rows('milestone'),skills:rows('skill'),sessions:rows('session'),workouts:rows('workout'),cashflow:monthlyCashflow(transactions)};
}
const WorkspaceContext=createContext<ReturnType<typeof derive>|null>(null);
export function WorkspaceProvider({children}:{children:ReactNode}) {
 const {data}=useSuspenseQuery(workspaceOptions);
 return <WorkspaceContext.Provider value={derive(data)}>{children}</WorkspaceContext.Provider>;
}
export function useWorkspace(){ const workspace=useContext(WorkspaceContext); if(!workspace) throw new Error('Workspace provider missing'); return workspace; }

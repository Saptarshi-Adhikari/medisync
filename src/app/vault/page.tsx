'use client';

import React from 'react';
import { RoleWorkspaceFrame } from '@/components/workspaces/RoleWorkspaceFrame';
import { ClientDashboard } from '@/components/ClientDashboard';
import { MemoryControls } from '@/components/MemoryControls';

export default function VaultWorkspacePage() {
  return (
    <RoleWorkspaceFrame targetRole="PATIENT" subdomainTag="vault.*" showAssistiveBar>
      {({ patient, handleUpdatePatient }) => (
        <div className="space-y-4">
          <div className="max-w-7xl mx-auto px-4 pt-4">
            <MemoryControls />
          </div>
          <ClientDashboard patient={patient} onUpdatePatient={handleUpdatePatient} />
        </div>
      )}
    </RoleWorkspaceFrame>
  );
}

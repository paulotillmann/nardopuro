import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import React from 'react';

const mockGetUsersAction = vi.fn();
const mockUpdateUserPasswordAction = vi.fn();

vi.mock('@/app/actions/users', () => ({
  getUsersAction: (...args: unknown[]) => mockGetUsersAction(...args),
  createUserAction: vi.fn(),
  updateUserProfileAction: vi.fn(),
  updateUserPasswordAction: (...args: unknown[]) => mockUpdateUserPasswordAction(...args),
  deleteUserAction: vi.fn(),
}));

import { UsersTab } from '@/components/settings/users-tab';

describe('UsersTab - Modal de alteração de senha', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mockGetUsersAction.mockResolvedValue({
      success: true,
      users: [
        {
          id: 'user-1',
          name: 'Maria Silva',
          email: 'maria@nardopuro.com.br',
          isAdmin: false,
          recebeWhatsappOs: false,
          whatsapp: '',
          perfilId: 'perfil-1',
          perfilNome: 'FINANCEIRO',
          perfilCodigo: 2,
          createdAt: '10/12/2026',
          lastAccess: 'Hoje às 10:00',
          avatarColor: 'from-purple-600 to-indigo-600',
        },
      ],
      availableProfiles: [
        {
          id: 'perfil-1',
          codigo: 2,
          nome: 'FINANCEIRO',
          descricao: 'Módulo financeiro',
          ativo: true,
        },
      ],
    });
  });

  it('exibe botão Alterar Senha no grid e abre modal apenas com nova senha e confirmação', async () => {
    render(<UsersTab />);

    const alterPasswordBtn = await screen.findByRole('button', { name: /alterar senha/i });
    fireEvent.click(alterPasswordBtn);

    expect(screen.getByText('Alterar Senha do Usuário')).toBeInTheDocument();
    expect(screen.queryByLabelText(/senha antiga|senha atual/i)).not.toBeInTheDocument();

    const newPasswordInput = screen.getByLabelText(/nova senha \(mín\. 6 caracteres\)/i);
    const confirmPasswordInput = screen.getByLabelText(/confirmar nova senha/i);

    expect(newPasswordInput).toBeInTheDocument();
    expect(confirmPasswordInput).toBeInTheDocument();
  });

  it('valida confirmação divergente e envia nova senha sem solicitar senha antiga', async () => {
    mockUpdateUserPasswordAction.mockResolvedValue({ success: true });

    render(<UsersTab />);

    const alterPasswordBtn = await screen.findByRole('button', { name: /alterar senha/i });
    fireEvent.click(alterPasswordBtn);

    const newPasswordInput = screen.getByLabelText(/nova senha \(mín\. 6 caracteres\)/i);
    const confirmPasswordInput = screen.getByLabelText(/confirmar nova senha/i);
    const submitBtn = screen.getAllByRole('button', { name: /^alterar senha$/i }).at(-1)!;

    fireEvent.change(newPasswordInput, { target: { value: 'novaSenha123' } });
    fireEvent.change(confirmPasswordInput, { target: { value: 'outraSenha' } });

    expect(screen.getByText('As senhas informadas não coincidem.')).toBeInTheDocument();
    expect(submitBtn).toBeDisabled();

    fireEvent.change(confirmPasswordInput, { target: { value: 'novaSenha123' } });
    expect(submitBtn).toBeEnabled();

    fireEvent.click(submitBtn);

    await waitFor(() => {
      expect(mockUpdateUserPasswordAction).toHaveBeenCalledWith('user-1', {
        newPassword: 'novaSenha123',
        confirmPassword: 'novaSenha123',
      });
    });

    expect(
      await screen.findByText('Senha do usuário "Maria Silva" alterada com sucesso.'),
    ).toBeInTheDocument();
  });
});

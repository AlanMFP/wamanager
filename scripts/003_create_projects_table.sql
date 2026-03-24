-- =============================================
-- TABELA DE PROJETOS PARA GESTÃO DE CLIENTES
-- =============================================

-- Criar tipo enum para status do projeto
DO $$ BEGIN
  CREATE TYPE project_status AS ENUM (
    'em_analise',
    'aguardando_documentos',
    'em_andamento',
    'aguardando_cliente',
    'concluido',
    'arquivado',
    'cancelado'
  );
EXCEPTION
  WHEN duplicate_object THEN null;
END $$;

-- Criar tipo enum para tipo de projeto
DO $$ BEGIN
  CREATE TYPE project_type AS ENUM (
    'consultoria',
    'contrato',
    'processo',
    'documento',
    'assessoria',
    'outro'
  );
EXCEPTION
  WHEN duplicate_object THEN null;
END $$;

-- Criar tipo enum para prioridade
DO $$ BEGIN
  CREATE TYPE project_priority AS ENUM (
    'baixa',
    'media',
    'alta',
    'urgente'
  );
EXCEPTION
  WHEN duplicate_object THEN null;
END $$;

-- Tabela de Projetos
CREATE TABLE IF NOT EXISTS projects (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  contact_id UUID NOT NULL REFERENCES contacts(id) ON DELETE CASCADE,
  
  -- Informações do projeto
  title TEXT NOT NULL,
  description TEXT,
  project_type project_type NOT NULL DEFAULT 'outro',
  
  -- Status e prioridade
  status project_status NOT NULL DEFAULT 'em_analise',
  priority project_priority NOT NULL DEFAULT 'media',
  
  -- Datas importantes
  start_date DATE,
  due_date DATE,
  completed_at TIMESTAMP WITH TIME ZONE,
  
  -- Valores (se aplicável)
  value DECIMAL(12, 2),
  
  -- Notas e observações
  notes TEXT,
  
  -- Responsável pelo projeto
  assigned_to UUID REFERENCES auth.users(id) ON DELETE SET NULL,
  
  -- Timestamps
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Índices para performance
CREATE INDEX IF NOT EXISTS idx_projects_contact_id ON projects(contact_id);
CREATE INDEX IF NOT EXISTS idx_projects_status ON projects(status);
CREATE INDEX IF NOT EXISTS idx_projects_priority ON projects(priority);
CREATE INDEX IF NOT EXISTS idx_projects_due_date ON projects(due_date);
CREATE INDEX IF NOT EXISTS idx_projects_assigned_to ON projects(assigned_to);

-- Trigger para atualizar updated_at automaticamente
CREATE OR REPLACE FUNCTION update_projects_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS trigger_projects_updated_at ON projects;
CREATE TRIGGER trigger_projects_updated_at
  BEFORE UPDATE ON projects
  FOR EACH ROW
  EXECUTE FUNCTION update_projects_updated_at();

-- Trigger para definir completed_at quando status muda para concluido
CREATE OR REPLACE FUNCTION set_project_completed_at()
RETURNS TRIGGER AS $$
BEGIN
  IF NEW.status = 'concluido' AND OLD.status != 'concluido' THEN
    NEW.completed_at = NOW();
  ELSIF NEW.status != 'concluido' AND OLD.status = 'concluido' THEN
    NEW.completed_at = NULL;
  END IF;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS trigger_project_completed_at ON projects;
CREATE TRIGGER trigger_project_completed_at
  BEFORE UPDATE ON projects
  FOR EACH ROW
  EXECUTE FUNCTION set_project_completed_at();

-- Habilitar RLS
ALTER TABLE projects ENABLE ROW LEVEL SECURITY;

-- Política de acesso para usuários autenticados
DROP POLICY IF EXISTS "Authenticated full access on projects" ON projects;
CREATE POLICY "Authenticated full access on projects" ON projects
  FOR ALL
  TO authenticated
  USING (true)
  WITH CHECK (true);

-- =============================================
-- TABELA DE HISTÓRICO DE STATUS DOS PROJETOS
-- =============================================

CREATE TABLE IF NOT EXISTS project_status_history (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  project_id UUID NOT NULL REFERENCES projects(id) ON DELETE CASCADE,
  old_status project_status,
  new_status project_status NOT NULL,
  changed_by UUID REFERENCES auth.users(id) ON DELETE SET NULL,
  notes TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Índice para busca por projeto
CREATE INDEX IF NOT EXISTS idx_project_status_history_project_id ON project_status_history(project_id);

-- Habilitar RLS
ALTER TABLE project_status_history ENABLE ROW LEVEL SECURITY;

-- Política de acesso
DROP POLICY IF EXISTS "Authenticated full access on project_status_history" ON project_status_history;
CREATE POLICY "Authenticated full access on project_status_history" ON project_status_history
  FOR ALL
  TO authenticated
  USING (true)
  WITH CHECK (true);

-- Trigger para registrar mudanças de status automaticamente
CREATE OR REPLACE FUNCTION log_project_status_change()
RETURNS TRIGGER AS $$
BEGIN
  IF OLD.status IS DISTINCT FROM NEW.status THEN
    INSERT INTO project_status_history (project_id, old_status, new_status)
    VALUES (NEW.id, OLD.status, NEW.status);
  END IF;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS trigger_log_project_status ON projects;
CREATE TRIGGER trigger_log_project_status
  AFTER UPDATE ON projects
  FOR EACH ROW
  EXECUTE FUNCTION log_project_status_change();

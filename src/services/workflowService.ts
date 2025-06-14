
import { supabase, isSupabaseAvailable } from './supabaseService';

export interface WorkflowTask {
  id: string;
  title: string;
  description?: string;
  entity_type: string;
  entity_id: string;
  assignee_email: string;
  status: 'pending' | 'in_progress' | 'completed' | 'cancelled';
  priority: 'low' | 'medium' | 'high' | 'urgent';
  due_date?: string;
  completed_at?: string;
  created_at: string;
  updated_at: string;
}

export interface ApprovalRequest {
  id: string;
  title: string;
  description: string;
  requestor: string;
  approver: string;
  status: 'pending' | 'approved' | 'rejected';
  entity_type: string;
  entity_id: string;
  comments?: string;
  created_at: string;
  approved_at?: string;
}

class WorkflowService {
  private static instance: WorkflowService;

  static getInstance(): WorkflowService {
    if (!WorkflowService.instance) {
      WorkflowService.instance = new WorkflowService();
    }
    return WorkflowService.instance;
  }

  private checkSupabaseAvailable() {
    if (!isSupabaseAvailable() || !supabase) {
      console.warn('Supabase not configured, using localStorage fallback');
      return false;
    }
    return true;
  }

  async getWorkflowTasks(assigneeEmail?: string): Promise<WorkflowTask[]> {
    if (this.checkSupabaseAvailable()) {
      try {
        let query = supabase!.from('workflow_tasks').select('*');
        
        if (assigneeEmail) {
          query = query.eq('assignee_email', assigneeEmail);
        }
        
        const { data, error } = await query.order('created_at', { ascending: false });
        
        if (error) throw error;
        return data || [];
      } catch (error) {
        console.error('Error fetching workflow tasks:', error);
      }
    }

    // Fallback to localStorage
    const tasks = localStorage.getItem('workflow_tasks');
    const allTasks = tasks ? JSON.parse(tasks) : this.getMockWorkflowTasks();
    
    if (assigneeEmail) {
      return allTasks.filter((task: WorkflowTask) => task.assignee_email === assigneeEmail);
    }
    
    return allTasks;
  }

  async createWorkflowTask(task: Omit<WorkflowTask, 'id' | 'created_at' | 'updated_at'>): Promise<WorkflowTask> {
    const newTask: WorkflowTask = {
      ...task,
      id: crypto.randomUUID(),
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString()
    };

    if (this.checkSupabaseAvailable()) {
      try {
        const { data, error } = await supabase!
          .from('workflow_tasks')
          .insert([newTask])
          .select()
          .single();
        
        if (error) throw error;
        return data;
      } catch (error) {
        console.error('Error creating workflow task:', error);
      }
    }

    // Fallback to localStorage
    const tasks = await this.getWorkflowTasks();
    tasks.unshift(newTask);
    localStorage.setItem('workflow_tasks', JSON.stringify(tasks));
    return newTask;
  }

  async updateWorkflowTask(id: string, updates: Partial<WorkflowTask>): Promise<WorkflowTask> {
    const updateData = { 
      ...updates, 
      updated_at: new Date().toISOString(),
      ...(updates.status === 'completed' && { completed_at: new Date().toISOString() })
    };

    if (this.checkSupabaseAvailable()) {
      try {
        const { data, error } = await supabase!
          .from('workflow_tasks')
          .update(updateData)
          .eq('id', id)
          .select()
          .single();
        
        if (error) throw error;
        return data;
      } catch (error) {
        console.error('Error updating workflow task:', error);
      }
    }

    // Fallback to localStorage
    const tasks = await this.getWorkflowTasks();
    const index = tasks.findIndex(t => t.id === id);
    if (index !== -1) {
      tasks[index] = { ...tasks[index], ...updateData };
      localStorage.setItem('workflow_tasks', JSON.stringify(tasks));
      return tasks[index];
    }
    throw new Error('Workflow task not found');
  }

  async createApprovalRequest(request: Omit<ApprovalRequest, 'id' | 'created_at'>): Promise<ApprovalRequest> {
    const newRequest: ApprovalRequest = {
      ...request,
      id: crypto.randomUUID(),
      created_at: new Date().toISOString()
    };

    // Create corresponding workflow task
    await this.createWorkflowTask({
      title: `Approval Required: ${request.title}`,
      description: request.description,
      entity_type: request.entity_type,
      entity_id: request.entity_id,
      assignee_email: request.approver,
      status: 'pending',
      priority: 'medium'
    });

    return newRequest;
  }

  async approveRequest(requestId: string, approverId: string, comments?: string): Promise<ApprovalRequest> {
    // This would update the approval status and complete related workflow tasks
    console.log(`Approving request ${requestId} by ${approverId}`, comments);
    
    // Update related workflow tasks
    const tasks = await this.getWorkflowTasks();
    const relatedTasks = tasks.filter(task => 
      task.entity_type === 'approval' && task.entity_id === requestId
    );
    
    for (const task of relatedTasks) {
      await this.updateWorkflowTask(task.id, { 
        status: 'completed',
        completed_at: new Date().toISOString()
      });
    }

    return {
      id: requestId,
      title: 'Mock Approval',
      description: 'Mock approval for demonstration',
      requestor: 'user@example.com',
      approver: approverId,
      status: 'approved',
      entity_type: 'policy',
      entity_id: 'policy-123',
      comments,
      approved_at: new Date().toISOString(),
      created_at: new Date().toISOString()
    };
  }

  private getMockWorkflowTasks(): WorkflowTask[] {
    return [
      {
        id: '1',
        title: 'Review Privacy Policy Update',
        description: 'Review and approve updated privacy policy v2.1',
        entity_type: 'policy',
        entity_id: 'policy-1',
        assignee_email: 'ceo@company.com',
        status: 'pending',
        priority: 'high',
        due_date: '2024-02-15',
        created_at: '2024-01-20T00:00:00Z',
        updated_at: '2024-01-20T00:00:00Z'
      },
      {
        id: '2',
        title: 'Security Risk Assessment',
        description: 'Complete quarterly security risk assessment',
        entity_type: 'risk',
        entity_id: 'risk-1',
        assignee_email: 'governance@company.com',
        status: 'in_progress',
        priority: 'medium',
        due_date: '2024-02-28',
        created_at: '2024-01-15T00:00:00Z',
        updated_at: '2024-01-25T00:00:00Z'
      }
    ];
  }
}

export const workflowService = WorkflowService.getInstance();

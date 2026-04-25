(() => {
  'use strict';

  // ============================================================================
  // STATE MANAGEMENT
  // ============================================================================
  
  const state = {
    currentView: 'dashboard',
    selectedProject: null,
    projects: [
      {
        id: 'proj-1',
        name: 'GamePlan Platform',
        vision: 'Build a collaborative planning platform that bridges human vision with AI agent execution',
        status: 'active',
        velocity: 85,
        lastActivity: new Date().toISOString(),
        phases: [
          { name: 'Foundation', progress: 100, status: 'complete' },
          { name: 'Core Features', progress: 65, status: 'active' },
          { name: 'Integration', progress: 20, status: 'planned' },
          { name: 'Launch', progress: 0, status: 'planned' }
        ],
        activeAgents: [
          { id: 'planner-1', role: 'Planner', status: 'active', currentTask: 'Feature decomposition: Team collaboration UI' },
          { id: 'coder-1', role: 'Coder', status: 'active', currentTask: 'Implementing real-time sync module' },
          { id: 'coder-2', role: 'Coder', status: 'active', currentTask: 'Building authentication flow' },
          { id: 'tester-1', role: 'Tester', status: 'active', currentTask: 'Validating user onboarding workflow' }
        ],
        recentDecisions: [
          { timestamp: new Date(Date.now() - 3600000).toISOString(), agent: 'planner-1', decision: 'Proposed: Add live activity feed to dashboard', confidence: 92, humanReview: 'pending' },
          { timestamp: new Date(Date.now() - 7200000).toISOString(), agent: 'planner-1', decision: 'Approved: Migrate to WebSocket for real-time updates', confidence: 88, humanReview: 'approved' },
          { timestamp: new Date(Date.now() - 10800000).toISOString(), agent: 'planner-1', decision: 'Research complete: Recommend Supabase for backend', confidence: 85, humanReview: 'approved' }
        ],
        completedTasks: [
          { id: 'task-1', title: 'User authentication system', completedBy: 'coder-1', verifiedBy: 'tester-1', timestamp: new Date(Date.now() - 86400000).toISOString() },
          { id: 'task-2', title: 'Project creation workflow', completedBy: 'coder-2', verifiedBy: 'tester-1', timestamp: new Date(Date.now() - 172800000).toISOString() },
          { id: 'task-3', title: 'Dashboard layout implementation', completedBy: 'coder-1', verifiedBy: 'tester-1', timestamp: new Date(Date.now() - 259200000).toISOString() }
        ],
        metrics: {
          tasksCompleted: 47,
          tasksInProgress: 8,
          tasksPlanned: 23,
          avgCompletionTime: '4.2h',
          testPassRate: 94
        }
      },
      {
        id: 'proj-2',
        name: 'AI Research Tool',
        vision: 'Create an intelligent research assistant that helps teams gather and synthesize information',
        status: 'active',
        velocity: 72,
        lastActivity: new Date(Date.now() - 1800000).toISOString(),
        phases: [
          { name: 'Research', progress: 100, status: 'complete' },
          { name: 'Prototype', progress: 45, status: 'active' },
          { name: 'Refinement', progress: 0, status: 'planned' },
          { name: 'Production', progress: 0, status: 'planned' }
        ],
        activeAgents: [
          { id: 'planner-2', role: 'Planner', status: 'active', currentTask: 'Planning data source integration strategy' },
          { id: 'coder-3', role: 'Coder', status: 'active', currentTask: 'Building search interface' },
          { id: 'tester-2', role: 'Tester', status: 'active', currentTask: 'Testing API integrations' }
        ],
        recentDecisions: [
          { timestamp: new Date(Date.now() - 1800000).toISOString(), agent: 'planner-2', decision: 'Proposed: Add PDF parsing capability', confidence: 78, humanReview: 'pending' }
        ],
        completedTasks: [
          { id: 'task-4', title: 'Search algorithm implementation', completedBy: 'coder-3', verifiedBy: 'tester-2', timestamp: new Date(Date.now() - 86400000).toISOString() }
        ],
        metrics: {
          tasksCompleted: 28,
          tasksInProgress: 5,
          tasksPlanned: 31,
          avgCompletionTime: '5.8h',
          testPassRate: 91
        }
      }
    ],
    activityStream: [],
    notifications: [
      { id: 'notif-1', type: 'decision', message: 'Planner proposed new feature for GamePlan Platform', timestamp: new Date(Date.now() - 3600000).toISOString(), read: false, projectId: 'proj-1' },
      { id: 'notif-2', type: 'milestone', message: 'Core Features phase reached 65% completion', timestamp: new Date(Date.now() - 7200000).toISOString(), read: false, projectId: 'proj-1' },
      { id: 'notif-3', type: 'decision', message: 'Research complete on backend selection', timestamp: new Date(Date.now() - 10800000).toISOString(), read: true, projectId: 'proj-1' }
    ],
    filters: {
      showCompleted: true,
      showPending: true,
      showActive: true,
      agentFilter: 'all'
    }
  };

  // ============================================================================
  // UTILITY FUNCTIONS
  // ============================================================================

  function formatTimestamp(isoString) {
    const date = new Date(isoString);
    const now = new Date();
    const diffMs = now - date;
    const diffMins = Math.floor(diffMs / 60000);
    const diffHours = Math.floor(diffMs / 3600000);
    const diffDays = Math.floor(diffMs / 86400000);

    if (diffMins < 1) return 'just now';
    if (diffMins < 60) return `${diffMins}m ago`;
    if (diffHours < 24) return `${diffHours}h ago`;
    if (diffDays < 7) return `${diffDays}d ago`;
    return date.toLocaleDateString();
  }

  function getStatusColor(status) {
    const colors = {
      active: 'var(--primary)',
      complete: 'var(--success)',
      planned: 'var(--text-muted)',
      pending: 'var(--warning)'
    };
    return colors[status] || 'var(--text-muted)';
  }

  function getRoleIcon(role) {
    const icons = {
      Planner: 'analytics',
      Coder: 'code',
      Tester: 'verified'
    };
    return icons[role] || 'smart_toy';
  }

  function calculateProjectHealth(project) {
    const velocityScore = project.velocity;
    const testScore = project.metrics.testPassRate;
    const activeAgentsScore = (project.activeAgents.length / 5) * 100;
    return Math.round((velocityScore + testScore + activeAgentsScore) / 3);
  }

  // ============================================================================
  // COMPONENT FUNCTIONS
  // ============================================================================

  function createIcon(name) {
    const span = document.createElement('span');
    span.className = 'material-symbols-outlined';
    span.textContent = name;
    return span;
  }

  function createProgressBar(percentage) {
    const container = document.createElement('div');
    container.className = 'progress-bar';
    const fill = document.createElement('div');
    fill.className = 'progress-fill';
    fill.style.width = `${percentage}%`;
    container.appendChild(fill);
    return container;
  }

  function createAgentCard(agent) {
    const card = document.createElement('div');
    card.className = 'agent-card';
    
    const header = document.createElement('div');
    header.className = 'agent-header';
    
    const icon = createIcon(getRoleIcon(agent.role));
    icon.style.color = 'var(--primary)';
    
    const info = document.createElement('div');
    info.className = 'agent-info';
    
    const role = document.createElement('div');
    role.className = 'agent-role';
    role.textContent = agent.role;
    
    const status = document.createElement('div');
    status.className = 'agent-status';
    status.innerHTML = `<span class="status-indicator active"></span> Active`;
    
    info.appendChild(role);
    info.appendChild(status);
    header.appendChild(icon);
    header.appendChild(info);
    
    const task = document.createElement('div');
    task.className = 'agent-task';
    task.textContent = agent.currentTask;
    
    card.appendChild(header);
    card.appendChild(task);
    
    return card;
  }

  function createDecisionCard(decision, projectId) {
    const card = document.createElement('div');
    card.className = 'decision-card';
    card.dataset.review = decision.humanReview;
    
    const header = document.createElement('div');
    header.className = 'decision-header';
    
    const agentInfo = document.createElement('div');
    agentInfo.className = 'decision-agent';
    agentInfo.innerHTML = `${createIcon('smart_toy').outerHTML} ${decision.agent}`;
    
    const timestamp = document.createElement('div');
    timestamp.className = 'decision-timestamp';
    timestamp.textContent = formatTimestamp(decision.timestamp);
    
    header.appendChild(agentInfo);
    header.appendChild(timestamp);
    
    const content = document.createElement('div');
    content.className = 'decision-content';
    content.textContent = decision.decision;
    
    const footer = document.createElement('div');
    footer.className = 'decision-footer';
    
    const confidence = document.createElement('div');
    confidence.className = 'decision-confidence';
    confidence.innerHTML = `Confidence: <strong>${decision.confidence}%</strong>`;
    
    const actions = document.createElement('div');
    actions.className = 'decision-actions';
    
    if (decision.humanReview === 'pending') {
      const approveBtn = document.createElement('button');
      approveBtn.className = 'btn-tonal btn-sm';
      approveBtn.innerHTML = `${createIcon('check').outerHTML} Approve`;
      approveBtn.onclick = () => handleDecisionApproval(projectId, decision, true);
      
      const rejectBtn = document.createElement('button');
      rejectBtn.className = 'btn-outlined btn-sm';
      rejectBtn.innerHTML = `${createIcon('close').outerHTML} Discuss`;
      rejectBtn.onclick = () => handleDecisionApproval(projectId, decision, false);
      
      actions.appendChild(approveBtn);
      actions.appendChild(rejectBtn);
    } else {
      const statusBadge = document.createElement('span');
      statusBadge.className = `status-badge status-${decision.humanReview}`;
      statusBadge.textContent = decision.humanReview.charAt(0).toUpperCase() + decision.humanReview.slice(1);
      actions.appendChild(statusBadge);
    }
    
    footer.appendChild(confidence);
    footer.appendChild(actions);
    
    card.appendChild(header);
    card.appendChild(content);
    card.appendChild(footer);
    
    return card;
  }

  function createPhaseTimeline(phases) {
    const timeline = document.createElement('div');
    timeline.className = 'phase-timeline';
    
    phases.forEach((phase, index) => {
      const phaseEl = document.createElement('div');
      phaseEl.className = 'phase-item';
      
      const indicator = document.createElement('div');
      indicator.className = `phase-indicator phase-${phase.status}`;
      
      if (phase.status === 'complete') {
        indicator.appendChild(createIcon('check_circle'));
      } else if (phase.status === 'active') {
        indicator.appendChild(createIcon('pending'));
      } else {
        indicator.appendChild(createIcon('radio_button_unchecked'));
      }
      
      const content = document.createElement('div');
      content.className = 'phase-content';
      
      const name = document.createElement('div');
      name.className = 'phase-name';
      name.textContent = phase.name;
      
      const progress = document.createElement('div');
      progress.className = 'phase-progress';
      progress.textContent = `${phase.progress}%`;
      
      content.appendChild(name);
      content.appendChild(progress);
      
      phaseEl.appendChild(indicator);
      phaseEl.appendChild(content);
      
      if (index < phases.length - 1) {
        const connector = document.createElement('div');
        connector.className = 'phase-connector';
        phaseEl.appendChild(connector);
      }
      
      timeline.appendChild(phaseEl);
    });
    
    return timeline;
  }

  function createTaskItem(task) {
    const item = document.createElement('div');
    item.className = 'task-item';
    
    const icon = createIcon('check_circle');
    icon.style.color = 'var(--success)';
    
    const content = document.createElement('div');
    content.className = 'task-content';
    
    const title = document.createElement('div');
    title.className = 'task-title';
    title.textContent = task.title;
    
    const meta = document.createElement('div');
    meta.className = 'task-meta';
    meta.textContent = `Completed by ${task.completedBy} • Verified by ${task.verifiedBy} • ${formatTimestamp(task.timestamp)}`;
    
    content.appendChild(title);
    content.appendChild(meta);
    
    item.appendChild(icon);
    item.appendChild(content);
    
    return item;
  }

  function createMetricCard(label, value, icon) {
    const card = document.createElement('div');
    card.className = 'metric-card';
    
    const iconEl = createIcon(icon);
    iconEl.style.color = 'var(--primary)';
    
    const content = document.createElement('div');
    content.className = 'metric-content';
    
    const valueEl = document.createElement('div');
    valueEl.className = 'metric-value';
    valueEl.textContent = value;
    
    const labelEl = document.createElement('div');
    labelEl.className = 'metric-label';
    labelEl.textContent = label;
    
    content.appendChild(valueEl);
    content.appendChild(labelEl);
    
    card.appendChild(iconEl);
    card.appendChild(content);
    
    return card;
  }

  function createProjectCard(project) {
    const card = document.createElement('div');
    card.className = 'project-card';
    card.onclick = () => handleProjectSelect(project.id);
    
    const header = document.createElement('div');
    header.className = 'project-card-header';
    
    const title = document.createElement('h3');
    title.textContent = project.name;
    
    const statusBadge = document.createElement('span');
    statusBadge.className = `status-badge status-${project.status}`;
    statusBadge.textContent = project.status.charAt(0).toUpperCase() + project.status.slice(1);
    
    header.appendChild(title);
    header.appendChild(statusBadge);
    
    const vision = document.createElement('p');
    vision.className = 'project-vision';
    vision.textContent = project.vision;
    
    const metrics = document.createElement('div');
    metrics.className = 'project-metrics';
    
    const velocity = document.createElement('div');
    velocity.className = 'metric-inline';
    velocity.innerHTML = `${createIcon('speed').outerHTML} <span>Velocity: ${project.velocity}%</span>`;
    
    const agents = document.createElement('div');
    agents.className = 'metric-inline';
    agents.innerHTML = `${createIcon('group').outerHTML} <span>${project.activeAgents.length} agents active</span>`;
    
    const activity = document.createElement('div');
    activity.className = 'metric-inline';
    activity.innerHTML = `${createIcon('schedule').outerHTML} <span>${formatTimestamp(project.lastActivity)}</span>`;
    
    metrics.appendChild(velocity);
    metrics.appendChild(agents);
    metrics.appendChild(activity);
    
    const progressLabel = document.createElement('div');
    progressLabel.className = 'progress-label';
    const currentPhase = project.phases.find(p => p.status === 'active');
    if (currentPhase) {
      progressLabel.textContent = `${currentPhase.name}: ${currentPhase.progress}%`;
    }
    
    const progressBar = createProgressBar(currentPhase ? currentPhase.progress : 0);
    
    card.appendChild(header);
    card.appendChild(vision);
    card.appendChild(metrics);
    card.appendChild(progressLabel);
    card.appendChild(progressBar);
    
    return card;
  }

  function createNotificationItem(notification) {
    const item = document.createElement('div');
    item.className = `notification-item ${notification.read ? 'read' : 'unread'}`;
    item.onclick = () => handleNotificationClick(notification.id);
    
    const icon = createIcon(notification.type === 'decision' ? 'lightbulb' : notification.type === 'milestone' ? 'flag' : 'info');
    icon.style.color = notification.read ? 'var(--text-muted)' : 'var(--primary)';
    
    const content = document.createElement('div');
    content.className = 'notification-content';
    
    const message = document.createElement('div');
    message.className = 'notification-message';
    message.textContent = notification.message;
    
    const timestamp = document.createElement('div');
    timestamp.className = 'notification-timestamp';
    timestamp.textContent = formatTimestamp(notification.timestamp);
    
    content.appendChild(message);
    content.appendChild(timestamp);
    
    if (!notification.read) {
      const indicator = document.createElement('div');
      indicator.className = 'notification-indicator';
      item.appendChild(indicator);
    }
    
    item.appendChild(icon);
    item.appendChild(content);
    
    return item;
  }

  // ============================================================================
  // VIEW RENDERING
  // ============================================================================

  function renderDashboard() {
    const main = document.getElementById('main-content');
    main.innerHTML = '';

    const header = document.createElement('div');
    header.className = 'view-header';
    
    const titleSection = document.createElement('div');
    const title = document.createElement('h1');
    title.textContent = 'Project Overview';
    const subtitle = document.createElement('p');
    subtitle.className = 'view-subtitle';
    subtitle.textContent = 'Monitor AI agent teams building your vision';
    titleSection.appendChild(title);
    titleSection.appendChild(subtitle);
    
    const actions = document.createElement('div');
    actions.className = 'view-actions';
    
    const newProjectBtn = document.createElement('button');
    newProjectBtn.className = 'btn-primary';
    newProjectBtn.innerHTML = `${createIcon('add').outerHTML} New Project`;
    newProjectBtn.onclick = handleNewProject;
    
    actions.appendChild(newProjectBtn);
    header.appendChild(titleSection);
    header.appendChild(actions);
    
    const grid = document.createElement('div');
    grid.className = 'project-grid';
    
    state.projects.forEach(project => {
      grid.appendChild(createProjectCard(project));
    });
    
    const statsSection = document.createElement('div');
    statsSection.className = 'stats-section';
    
    const statsHeader = document.createElement('h2');
    statsHeader.textContent = 'Global Metrics';
    
    const statsGrid = document.createElement('div');
    statsGrid.className = 'stats-grid';
    
    const totalTasks = state.projects.reduce((sum, p) => sum + p.metrics.tasksCompleted, 0);
    const avgVelocity = Math.round(state.projects.reduce((sum, p) => sum + p.velocity, 0) / state.projects.length);
    const activeAgents = state.projects.reduce((sum, p) => sum + p.activeAgents.length, 0);
    const avgTestRate = Math.round(state.projects.reduce((sum, p) => sum + p.metrics.testPassRate, 0) / state.projects.length);
    
    statsGrid.appendChild(createMetricCard('Tasks Completed', totalTasks, 'task_alt'));
    statsGrid.appendChild(createMetricCard('Avg Velocity', `${avgVelocity}%`, 'speed'));
    statsGrid.appendChild(createMetricCard('Active Agents', activeAgents, 'smart_toy'));
    statsGrid.appendChild(createMetricCard('Test Pass Rate', `${avgTestRate}%`, 'verified'));
    
    statsSection.appendChild(statsHeader);
    statsSection.appendChild(statsGrid);
    
    main.appendChild(header);
    main.appendChild(grid);
    main.appendChild(statsSection);
  }

  function renderProjectDetail() {
    const project = state.projects.find(p => p.id === state.selectedProject);
    if (!project) {
      renderDashboard();
      return;
    }

    const main = document.getElementById('main-content');
    main.innerHTML = '';

    const header = document.createElement('div');
    header.className = 'view-header';
    
    const titleSection = document.createElement('div');
    
    const breadcrumb = document.createElement('div');
    breadcrumb.className = 'breadcrumb';
    breadcrumb.innerHTML = `<a href="#" onclick="event.preventDefault(); window.handleBackToDashboard();">Projects</a> / ${project.name}`;
    
    const title = document.createElement('h1');
    title.textContent = project.name;
    
    const vision = document.createElement('p');
    vision.className = 'view-subtitle';
    vision.textContent = project.vision;
    
    titleSection.appendChild(breadcrumb);
    titleSection.appendChild(title);
    titleSection.appendChild(vision);
    
    const actions = document.createElement('div');
    actions.className = 'view-actions';
    
    const provideFeedbackBtn = document.createElement('button');
    provideFeedbackBtn.className = 'btn-primary';
    provideFeedbackBtn.innerHTML = `${createIcon('chat').outerHTML} Provide Feedback`;
    provideFeedbackBtn.onclick = () => handleProvideFeedback(project.id);
    
    const healthScore = calculateProjectHealth(project);
    const healthBadge = document.createElement('div');
    healthBadge.className = 'health-badge';
    healthBadge.innerHTML = `${createIcon('favorite').outerHTML} Health: ${healthScore}%`;
    healthBadge.style.color = healthScore > 80 ? 'var(--success)' : healthScore > 60 ? 'var(--warning)' : 'var(--error)';
    
    actions.appendChild(healthBadge);
    actions.appendChild(provideFeedbackBtn);
    
    header.appendChild(titleSection);
    header.appendChild(actions);
    
    const phaseSection = document.createElement('div');
    phaseSection.className = 'section';
    
    const phaseHeader = document.createElement('h2');
    phaseHeader.textContent = 'Project Phases';
    
    const timeline = createPhaseTimeline(project.phases);
    
    phaseSection.appendChild(phaseHeader);
    phaseSection.appendChild(timeline);
    
    const agentSection = document.createElement('div');
    agentSection.className = 'section';
    
    const agentHeader = document.createElement('h2');
    agentHeader.textContent = 'Active Agents';
    
    const agentGrid = document.createElement('div');
    agentGrid.className = 'agent-grid';
    
    project.activeAgents.forEach(agent => {
      agentGrid.appendChild(createAgentCard(agent));
    });
    
    agentSection.appendChild(agentHeader);
    agentSection.appendChild(agentGrid);
    
    const decisionSection = document.createElement('div');
    decisionSection.className = 'section';
    
    const decisionHeader = document.createElement('div');
    decisionHeader.className = 'section-header';
    
    const decisionTitle = document.createElement('h2');
    decisionTitle.textContent = 'Recent Decisions';
    
    const pendingCount = project.recentDecisions.filter(d => d.humanReview === 'pending').length;
    if (pendingCount > 0) {
      const badge = document.createElement('span');
      badge.className = 'badge-count';
      badge.textContent = pendingCount;
      decisionTitle.appendChild(badge);
    }
    
    decisionHeader.appendChild(decisionTitle);
    
    const decisionList = document.createElement('div');
    decisionList.className = 'decision-list';
    
    project.recentDecisions.forEach(decision => {
      decisionList.appendChild(createDecisionCard(decision, project.id));
    });
    
    decisionSection.appendChild(decisionHeader);
    decisionSection.appendChild(decisionList);
    
    const metricsSection = document.createElement('div');
    metricsSection.className = 'section';
    
    const metricsHeader = document.createElement('h2');
    metricsHeader.textContent = 'Metrics';
    
    const metricsGrid = document.createElement('div');
    metricsGrid.className = 'metrics-grid';
    
    metricsGrid.appendChild(createMetricCard('Completed', project.metrics.tasksCompleted, 'task_alt'));
    metricsGrid.appendChild(createMetricCard('In Progress', project.metrics.tasksInProgress, 'pending_actions'));
    metricsGrid.appendChild(createMetricCard('Planned', project.metrics.tasksPlanned, 'schedule'));
    metricsGrid.appendChild(createMetricCard('Avg Time', project.metrics.avgCompletionTime, 'timer'));
    
    metricsSection.appendChild(metricsHeader);
    metricsSection.appendChild(metricsGrid);
    
    const taskSection = document.createElement('div');
    taskSection.className = 'section';
    
    const taskHeader = document.createElement('h2');
    taskHeader.textContent = 'Recently Completed';
    
    const taskList = document.createElement('div');
    taskList.className = 'task-list';
    
    project.completedTasks.slice(0, 5).forEach(task => {
      taskList.appendChild(createTaskItem(task));
    });
    
    taskSection.appendChild(taskHeader);
    taskSection.appendChild(taskList);
    
    main.appendChild(header);
    main.appendChild(phaseSection);
    main.appendChild(agentGrid.children.length > 0 ? agentSection : document.createTextNode(''));
    main.appendChild(decisionSection);
    main.appendChild(metricsSection);
    main.appendChild(taskSection);
  }

  function renderActivityFeed() {
    const main = document.getElementById('main-content');
    main.innerHTML = '';

    const header = document.createElement('div');
    header.className = 'view-header';
    
    const title = document.createElement('h1');
    title.textContent = 'Activity Feed';
    
    const subtitle = document.createElement('p');
    subtitle.className = 'view-subtitle';
    subtitle.textContent = 'Real-time stream of all agent activities across projects';
    
    header.appendChild(title);
    header.appendChild(subtitle);
    
    const filters = document.createElement('div');
    filters.className = 'activity-filters';
    
    const filterChips = document.createElement('div');
    filterChips.className = 'filter-chips';
    
    const allChip = document.createElement('button');
    allChip.className = 'chip';
    allChip.setAttribute('aria-selected', state.filters.agentFilter === 'all');
    allChip.textContent = 'All';
    allChip.onclick = () => handleFilterChange('agentFilter', 'all');
    
    const plannerChip = document.createElement('button');
    plannerChip.className = 'chip';
    plannerChip.setAttribute('aria-selected', state.filters.agentFilter === 'planner');
    plannerChip.innerHTML = `${createIcon('analytics').outerHTML} Planners`;
    plannerChip.onclick = () => handleFilterChange('agentFilter', 'planner');
    
    const coderChip = document.createElement('button');
    coderChip.className = 'chip';
    coderChip.setAttribute('aria-selected', state.filters.agentFilter === 'coder');
    coderChip.innerHTML = `${createIcon('code').outerHTML} Coders`;
    coderChip.onclick = () => handleFilterChange('agentFilter', 'coder');
    
    const testerChip = document.createElement('button');
    testerChip.className = 'chip';
    testerChip.setAttribute('aria-selected', state.filters.agentFilter === 'tester');
    testerChip.innerHTML = `${createIcon('verified').outerHTML} Testers`;
    testerChip.onclick = () => handleFilterChange('agentFilter', 'tester');
    
    filterChips.appendChild(allChip);
    filterChips.appendChild(plannerChip);
    filterChips.appendChild(coderChip);
    filterChips.appendChild(testerChip);
    
    filters.appendChild(filterChips);
    
    const feed = document.createElement('div');
    feed.className = 'activity-feed';
    
    const placeholder = document.createElement('div');
    placeholder.className = 'empty-state';
    placeholder.innerHTML = `
      ${createIcon('info').outerHTML}
      <h3>Activity feed coming soon</h3>
      <p>This view will show a real-time stream of agent activities</p>
    `;
    
    feed.appendChild(placeholder);
    
    main.appendChild(header);
    main.appendChild(filters);
    main.appendChild(feed);
  }

  function renderAnalytics() {
    const main = document.getElementById('main-content');
    main.innerHTML = '';

    const header = document.createElement('div');
    header.className = 'view-header';
    
    const title = document.createElement('h1');
    title.textContent = 'Analytics';
    
    const subtitle = document.createElement('p');
    subtitle.className = 'view-subtitle';
    subtitle.textContent = 'Deep insights into team performance and project health';
    
    header.appendChild(title);
    header.appendChild(subtitle);
    
    const content = document.createElement('div');
    content.className = 'analytics-content';
    
    const placeholder = document.createElement('div');
    placeholder.className = 'empty-state';
    placeholder.innerHTML = `
      ${createIcon('analytics').outerHTML}
      <h3>Advanced analytics coming soon</h3>
      <p>Velocity trends, agent performance, prediction models, and more</p>
    `;
    
    content.appendChild(placeholder);
    
    main.appendChild(header);
    main.appendChild(content);
  }

  function renderSettings() {
    const main = document.getElementById('main-content');
    main.innerHTML = '';

    const header = document.createElement('div');
    header.className = 'view-header';
    
    const title = document.createElement('h1');
    title.textContent = 'Settings';
    
    const subtitle = document.createElement('p');
    subtitle.className = 'view-subtitle';
    subtitle.textContent = 'Configure your workspace and agent behavior';
    
    header.appendChild(title);
    header.appendChild(subtitle);
    
    const content = document.createElement('div');
    content.className = 'settings-content';
    
    const placeholder = document.createElement('div');
    placeholder.className = 'empty-state';
    placeholder.innerHTML = `
      ${createIcon('settings').outerHTML}
      <h3>Settings coming soon</h3>
      <p>Agent configuration, notification preferences, integrations, and more</p>
    `;
    
    content.appendChild(placeholder);
    
    main.appendChild(header);
    main.appendChild(content);
  }

  // ============================================================================
  // EVENT HANDLERS
  // ============================================================================

  function handleNavigation(view) {
    state.currentView = view;
    
    document.querySelectorAll('.nav-item').forEach(item => {
      item.classList.remove('active');
    });
    
    const activeNav = document.querySelector(`[data-view="${view}"]`);
    if (activeNav) {
      activeNav.classList.add('active');
    }
    
    switch(view) {
      case 'dashboard':
        renderDashboard();
        break;
      case 'activity':
        renderActivityFeed();
        break;
      case 'analytics':
        renderAnalytics();
        break;
      case 'settings':
        renderSettings();
        break;
      default:
        renderDashboard();
    }
  }

  function handleProjectSelect(projectId) {
    state.selectedProject = projectId;
    state.currentView = 'project-detail';
    renderProjectDetail();
  }

  function handleBackToDashboard() {
    state.selectedProject = null;
    state.currentView = 'dashboard';
    handleNavigation('dashboard');
  }

  function handleDecisionApproval(projectId, decision, approved) {
    const project = state.projects.find(p => p.id === projectId);
    if (!project) return;
    
    const decisionIndex = project.recentDecisions.findIndex(d => d === decision);
    if (decisionIndex !== -1) {
      project.recentDecisions[decisionIndex].humanReview = approved ? 'approved' : 'discussed';
      
      const notification = {
        id: `notif-${Date.now()}`,
        type: 'decision',
        message: `Decision ${approved ? 'approved' : 'flagged for discussion'}: ${decision.decision.substring(0, 50)}...`,
        timestamp: new Date().toISOString(),
        read: false,
        projectId: projectId
      };
      state.notifications.unshift(notification);
      
      updateNotificationBadge();
      renderProjectDetail();
    }
  }

  function handleProvideFeedback(projectId) {
    const overlay = document.createElement('div');
    overlay.className = 'modal-overlay';
    
    const modal = document.createElement('div');
    modal.className = 'modal';
    
    const modalHeader = document.createElement('div');
    modalHeader.className = 'modal-header';
    
    const modalTitle = document.createElement('h2');
    modalTitle.textContent = 'Provide Feedback';
    
    const closeBtn = document.createElement('button');
    closeBtn.className = 'btn-icon';
    closeBtn.innerHTML = createIcon('close').outerHTML;
    closeBtn.onclick = () => overlay.remove();
    
    modalHeader.appendChild(modalTitle);
    modalHeader.appendChild(closeBtn);
    
    const modalBody = document.createElement('div');
    modalBody.className = 'modal-body';
    
    const label = document.createElement('label');
    label.textContent = 'Share your thoughts, direction, or priorities:';
    label.className = 'input-label';
    
    const textarea = document.createElement('textarea');
    textarea.className = 'input';
    textarea.rows = 6;
    textarea.placeholder = 'e.g., Focus more on user onboarding this sprint, or: The PDF feature is lower priority than real-time collaboration';
    
    modalBody.appendChild(label);
    modalBody.appendChild(textarea);
    
    const modalFooter = document.createElement('div');
    modalFooter.className = 'modal-footer';
    
    const cancelBtn = document.createElement('button');
    cancelBtn.className = 'btn-outlined';
    cancelBtn.textContent = 'Cancel';
    cancelBtn.onclick = () => overlay.remove();
    
    const submitBtn = document.createElement('button');
    submitBtn.className = 'btn-primary';
    submitBtn.textContent = 'Send to Planner';
    submitBtn.onclick = () => {
      if (textarea.value.trim()) {
        const notification = {
          id: `notif-${Date.now()}`,
          type: 'decision',
          message: `New feedback received for project`,
          timestamp: new Date().toISOString(),
          read: false,
          projectId: projectId
        };
        state.notifications.unshift(notification);
        updateNotificationBadge();
        overlay.remove();
        
        const successToast = document.createElement('div');
        successToast.className = 'toast';
        successToast.textContent = 'Feedback sent to planning agent';
        document.body.appendChild(successToast);
        setTimeout(() => successToast.remove(), 3000);
      }
    };
    
    modalFooter.appendChild(cancelBtn);
    modalFooter.appendChild(submitBtn);
    
    modal.appendChild(modalHeader);
    modal.appendChild(modalBody);
    modal.appendChild(modalFooter);
    
    overlay.appendChild(modal);
    document.body.appendChild(overlay);
    
    setTimeout(() => textarea.focus(), 100);
  }

  function handleNewProject() {
    const overlay = document.createElement('div');
    overlay.className = 'modal-overlay';
    
    const modal = document.createElement('div');
    modal.className = 'modal';
    
    const modalHeader = document.createElement('div');
    modalHeader.className = 'modal-header';
    
    const modalTitle = document.createElement('h2');
    modalTitle.textContent = 'New Project';
    
    const closeBtn = document.createElement('button');
    closeBtn.className = 'btn-icon';
    closeBtn.innerHTML = createIcon('close').outerHTML;
    closeBtn.onclick = () => overlay.remove();
    
    modalHeader.appendChild(modalTitle);
    modalHeader.appendChild(closeBtn);
    
    const modalBody = document.createElement('div');
    modalBody.className = 'modal-body';
    
    const nameLabel = document.createElement('label');
    nameLabel.textContent = 'Project Name';
    nameLabel.className = 'input-label';
    
    const nameInput = document.createElement('input');
    nameInput.type = 'text';
    nameInput.className = 'input';
    nameInput.placeholder = 'e.g., Customer Portal Redesign';
    
    const visionLabel = document.createElement('label');
    visionLabel.textContent = 'Vision';
    visionLabel.className = 'input-label';
    visionLabel.style.marginTop = '16px';
    
    const visionInput = document.createElement('textarea');
    visionInput.className = 'input';
    visionInput.rows = 4;
    visionInput.placeholder = 'Describe what you want to build and why...';
    
    modalBody.appendChild(nameLabel);
    modalBody.appendChild(nameInput);
    modalBody.appendChild(visionLabel);
    modalBody.appendChild(visionInput);
    
    const modalFooter = document.createElement('div');
    modalFooter.className = 'modal-footer';
    
    const cancelBtn = document.createElement('button');
    cancelBtn.className = 'btn-outlined';
    cancelBtn.textContent = 'Cancel';
    cancelBtn.onclick = () => overlay.remove();
    
    const createBtn = document.createElement('button');
    createBtn.className = 'btn-primary';
    createBtn.textContent = 'Create & Start Planning';
    createBtn.onclick = () => {
      if (nameInput.value.trim() && visionInput.value.trim()) {
        overlay.remove();
        const toast = document.createElement('div');
        toast.className = 'toast';
        toast.textContent = 'Project created. Planner agent is analyzing your vision...';
        document.body.appendChild(toast);
        setTimeout(() => toast.remove(), 3000);
      }
    };
    
    modalFooter.appendChild(cancelBtn);
    modalFooter.appendChild(createBtn);
    
    modal.appendChild(modalHeader);
    modal.appendChild(modalBody);
    modal.appendChild(modalFooter);
    
    overlay.appendChild(modal);
    document.body.appendChild(overlay);
    
    setTimeout(() => nameInput.focus(), 100);
  }

  function handleNotificationClick(notifId) {
    const notification = state.notifications.find(n => n.id === notifId);
    if (!notification) return;
    
    notification.read = true;
    updateNotificationBadge();
    
    if (notification.projectId) {
      handleProjectSelect(notification.projectId);
    }
    
    const panel = document.getElementById('notification-panel');
    if (panel) {
      panel.classList.remove('open');
    }
  }

  function handleFilterChange(filterKey, value) {
    state.filters[filterKey] = value;
    renderActivityFeed();
  }

  function toggleNotificationPanel() {
    const panel = document.getElementById('notification-panel');
    if (!panel) return;
    
    panel.classList.toggle('open');
    
    if (panel.classList.contains('open')) {
      renderNotificationPanel();
    }
  }

  function updateNotificationBadge() {
    const badge = document.querySelector('.notification-badge');
    const unreadCount = state.notifications.filter(n => !n.read).length;
    
    if (badge) {
      if (unreadCount > 0) {
        badge.textContent = unreadCount > 9 ? '9+' : unreadCount;
        badge.style.display = 'block';
      } else {
        badge.style.display = 'none';
      }
    }
  }

  function renderNotificationPanel() {
    const panel = document.getElementById('notification-panel');
    if (!panel) return;
    
    const header = panel.querySelector('.notification-panel-header h3');
    if (header) {
      const unreadCount = state.notifications.filter(n => !n.read).length;
      header.textContent = unreadCount > 0 ? `Notifications (${unreadCount})` : 'Notifications';
    }
    
    const list = panel.querySelector('.notification-list');
    if (!list) return;
    
    list.innerHTML = '';
    
    if (state.notifications.length === 0) {
      const empty = document.createElement('div');
      empty.className = 'empty-state';
      empty.innerHTML = `
        ${createIcon('notifications').outerHTML}
        <p>No notifications</p>
      `;
      list.appendChild(empty);
    } else {
      state.notifications.forEach(notification => {
        list.appendChild(createNotificationItem(notification));
      });
    }
  }

  // ============================================================================
  // INITIALIZATION
  // ============================================================================

  function initializeApp() {
    const app = document.getElementById('app');
    
    app.innerHTML = `
      <nav class="sidebar">
        <div class="sidebar-header">
          <div class="logo">
            <span class="material-symbols-outlined">hub</span>
            <span>Dark Factory</span>
          </div>
        </div>
        <div class="nav-items">
          <a href="#" class="nav-item active" data-view="dashboard">
            <span class="material-symbols-outlined">dashboard</span>
            <span>Dashboard</span>
          </a>
          <a href="#" class="nav-item" data-view="activity">
            <span class="material-symbols-outlined">bolt</span>
            <span>Activity</span>
          </a>
          <a href="#" class="nav-item" data-view="analytics">
            <span class="material-symbols-outlined">analytics</span>
            <span>Analytics</span>
          </a>
          <a href="#" class="nav-item" data-view="settings">
            <span class="material-symbols-outlined">settings</span>
            <span>Settings</span>
          </a>
        </div>
      </nav>
      <main class="main-container">
        <header class="top-bar">
          <div class="search-container">
            <span class="material-symbols-outlined">search</span>
            <input type="text" class="search-input" placeholder="Search projects, agents, decisions...">
          </div>
          <div class="top-bar-actions">
            <button class="btn-icon notification-btn" id="notification-btn">
              <span class="material-symbols-outlined">notifications</span>
              <span class="notification-badge">2</span>
            </button>
          </div>
        </header>
        <div class="content-wrapper">
          <div id="main-content"></div>
        </div>
      </main>
      <div id="notification-panel" class="notification-panel">
        <div class="notification-panel-header">
          <h3>Notifications</h3>
          <button class="btn-icon" id="close-notifications">
            <span class="material-symbols-outlined">close</span>
          </button>
        </div>
        <div class="notification-list"></div>
      </div>
    `;
    
    document.querySelectorAll('.nav-item').forEach(item => {
      item.addEventListener('click', (e) => {
        e.preventDefault();
        const view = item.dataset.view;
        handleNavigation(view);
      });
    });
    
    const notificationBtn = document.getElementById('notification-btn');
    if (notificationBtn) {
      notificationBtn.addEventListener('click', toggleNotificationPanel);
    }
    
    const closeNotifications = document.getElementById('close-notifications');
    if (closeNotifications) {
      closeNotifications.addEventListener('click', () => {
        const panel = document.getElementById('notification-panel');
        if (panel) {
          panel.classList.remove('open');
        }
      });
    }
    
    window.handleBackToDashboard = handleBackToDashboard;
    
    updateNotificationBadge();
    renderDashboard();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initializeApp);
  } else {
    initializeApp();
  }
})();
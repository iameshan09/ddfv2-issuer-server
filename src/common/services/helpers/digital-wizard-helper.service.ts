import { BadRequestException, Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';
import DConfigType from 'src/common/enums/d-config-type.enum';
import { DigitalWizardIssueMode } from 'src/common/enums/digital_wizard_issue_mode.enum';
import { DigitalWizardOwnershipConfigMode } from 'src/common/enums/dignital_wizard_ownership_config_mode.enum';
import DocFlowStepStatus from 'src/common/enums/doc-flow-step-status.enum';
import WizardFlowFinalReviewerRequiredException from 'src/common/exceptions/http/digital-wizard/wizard-flow-final-reviewer-required.exception';
import { DigitalWizardFlowStepInvalidPrerequisitesFoundException } from 'src/common/exceptions/http/digital-wizard/wizard-flow-step-invalid-prerequisites-found.exception';
import DigitalWizardIssueModeMismatchException from 'src/common/exceptions/http/digital-wizard/wizard-issue-mode-mismatch.exception';
import { DigitalWizardNotFoundException } from 'src/common/exceptions/http/digital-wizard/wizard-not-found-exception';
import { DigitalWizardNotInRequiredStageException } from 'src/common/exceptions/http/digital-wizard/wizard-not-in-requred-stage';
import WizardNotSavedAsTemplateException from 'src/common/exceptions/http/digital-wizard/wizard-not-saved-as-template.exception';
import { InternalErrorException } from 'src/common/exceptions/http/internal-error.exception';
import CreateDigitalWizardFlowStepWithOptionalSequence from 'src/common/interfaces/create-digital-wizard-flow-step-with-optional-sequence.interface';
import {
  DigitalWizard,
  DigitalWizardDocument,
} from 'src/common/schemas/digital_wizard.schema';
import DigitalWizardFlow from 'src/common/schemas/digital_wizard_flow.schema';
import DigitalWizardFlowStep from 'src/common/schemas/digital_wizard_flow_step.schema';
import { DocFlowStep } from 'src/common/schemas/doc_flow_step.schema';
import {
  ExpandedFlowStep,
  ExpandedFlowStepWithDocId,
} from 'src/common/types/digital-wizard-helper.types';
import { MongoPlainJsObject } from 'src/common/types/mongoose.types';
import { CreateDigitalWizardFlowStepDto } from 'src/digital_wizard/dtos/create-digital-wizard-flow-step.dto';
import { CreateDigitalWizardFlowDto } from 'src/digital_wizard/dtos/create-digital-wizard-flow.dto';

@Injectable()
class DigitalWizardHelperService {
  constructor(
    @InjectModel(DigitalWizard.name)
    private readonly model: Model<DigitalWizard>,
  ) {}

  async findByIdOrThrow(id: string | Types.ObjectId) {
    const digitalWizard = await this.model.findById(id);
    if (!digitalWizard) {
      throw new DigitalWizardNotFoundException(
        `digital wizard with id ${id} not found`,
      );
    }
    return digitalWizard;
  }

  ensureWizardIsInRequiredStage(requiredStage: number, currentStage: number) {
    if (requiredStage !== currentStage) {
      throw new DigitalWizardNotInRequiredStageException(
        `digital wizard is required to be in stage ${requiredStage} but is in stage ${currentStage}`,
      );
    }
  }

  getDocTemplate(
    digitalWizard: DigitalWizardDocument | MongoPlainJsObject<DigitalWizard>,
  ) {
    if (!digitalWizard.doc_template) {
      throw new InternalErrorException(
        `digital wizard with id ${digitalWizard._id} does not have a doc template`,
      );
    }
    return digitalWizard.doc_template;
  }

  expandFlowStep(
    flowSteps: DigitalWizardFlowStep[],
    docFlowSteps: DocFlowStep[],
  ): ExpandedFlowStep[] {
    const expandedFlowSteps = flowSteps.map((flowStep) => {
      const docFlowStep = docFlowSteps.find(
        (step) => step.step_id === flowStep.id,
      );
      if (!docFlowStep) {
        throw new InternalErrorException(
          `doc flow step not found for id ${flowStep.id}`,
        );
      }
      return {
        ...flowStep,
        ...docFlowStep,
      };
    });
    return expandedFlowSteps;
  }

  ensureFinalReviewerExists(flow: DigitalWizardFlow) {
    if (!flow?.final_reviewer) {
      throw new WizardFlowFinalReviewerRequiredException(
        'Final reviewer is not set in the flow',
      );
    }

    return flow.final_reviewer;
  }

  enusureTopicIdExistsIfRequired(
    digitalWizard: DigitalWizardDocument | MongoPlainJsObject<DigitalWizard>,
    dConfigType: DConfigType,
  ) {
    if (dConfigType === DConfigType.CONSENSUS) {
      if (!digitalWizard.topicId) {
        throw new InternalErrorException(
          'Topic ID is not set in the digital wizard',
        );
      }
    }
  }

  ensureWizardSavedAsTemplate(
    digitalWizard: DigitalWizardDocument | MongoPlainJsObject<DigitalWizard>,
  ) {
    if (!digitalWizard?.template) {
      throw new WizardNotSavedAsTemplateException(
        `This wizard is not saved as a template.`,
      );
    }
  }

  ensureWizardStageEqualOrGreater(requiredStage: number, currentStage: number) {
    if (requiredStage > currentStage) {
      throw new DigitalWizardNotInRequiredStageException(
        `This wizard must be in stage ${requiredStage} or greater.`,
      );
    }
  }

  ensureIssueMode(
    digitalWizard: DigitalWizardDocument | MongoPlainJsObject<DigitalWizard>,
    issueMode: DigitalWizardIssueMode,
  ) {
    if (digitalWizard.issue_mode !== issueMode) {
      throw new DigitalWizardIssueModeMismatchException(
        `This request supports only for ${issueMode} issue mode.`,
      );
    }
  }

  expandFlowStepWithDocId(
    flowSteps: DigitalWizardFlowStep[],
    docFlowSteps: DocFlowStep[],
    docId: Types.ObjectId,
  ): ExpandedFlowStepWithDocId[] {
    return this.expandFlowStep(flowSteps, docFlowSteps).map((step) => ({
      ...step,
      docId,
    }));
  }

  private assignSequenceBasedOnPrerequisites(
    steps: CreateDigitalWizardFlowStepDto[],
  ): DigitalWizardFlowStep[] {
    const idToStep = new Map<
      string,
      CreateDigitalWizardFlowStepWithOptionalSequence
    >();
    const idToIndex = new Map<string, number>();
    steps.forEach((step, idx) => {
      idToStep.set(step.id, step);
      idToIndex.set(step.id, idx);
    });

    // Cycle detection (direct cycles)
    for (const step of steps) {
      for (const prereqId of step.prerequisite_steps) {
        const prereqStep = idToStep.get(prereqId);
        if (prereqStep && prereqStep.prerequisite_steps.includes(step.id)) {
          throw new DigitalWizardFlowStepInvalidPrerequisitesFoundException(
            `Cycle detected between step "${step.id}" and "${prereqId}"`,
          );
        }
      }
    }

    // Topological sort with stable order
    const visited = new Set<string>();
    const onStack = new Set<string>();
    const sorted: CreateDigitalWizardFlowStepWithOptionalSequence[] = [];

    function visit(step: CreateDigitalWizardFlowStepWithOptionalSequence) {
      if (visited.has(step.id)) return;
      if (onStack.has(step.id))
        throw new Error(`Cycle detected at step "${step.id}"`);
      onStack.add(step.id);
      for (const prereqId of step.prerequisite_steps) {
        const prereqStep = idToStep.get(prereqId);
        if (!prereqStep) continue; // ignore missing
        visit(prereqStep);
      }
      onStack.delete(step.id);
      visited.add(step.id);
      sorted.push(step);
    }

    // Stable: process in original array order
    for (const step of steps) {
      visit(step);
    }

    // Remove duplicates (topological sort may push the same node multiple times)
    const topologicalOrder = Array.from(new Set(sorted));

    // Assign sequence values (starting at 0)
    topologicalOrder.forEach((step, idx) => {
      step.sequence = idx;
    });

    // Return the array (you can return in topological order or original order with updated sequence)
    return topologicalOrder as unknown as DigitalWizardFlowStep[];
  }

  attachSequenceToFlowSteps(
    flow: CreateDigitalWizardFlowDto,
  ): DigitalWizardFlowStep[] {
    const { force_sequence, steps } = flow;

    if (force_sequence) {
      return steps.map((e, i) => ({
        ...e,
        sequence: i,
      }));
    }

    return this.assignSequenceBasedOnPrerequisites(steps);
  }
}

export { DigitalWizardHelperService };

import WsEventsEnum from '../enums/ws-events.enum';

interface IWsMessage {
  id: string;
  event: WsEventsEnum;
  payload?: Record<string, any>;
}

export default IWsMessage;

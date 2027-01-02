CREATE OR REPLACE FUNCTION public.delete_inventory_movement(
  p_movement_id uuid,
  p_item_id uuid,
  p_farm_id uuid,
  p_user_id uuid
)
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  current_quantity numeric;
  movement_quantity numeric;
  movement_type text;
  new_quantity numeric;
BEGIN
  IF p_user_id IS DISTINCT FROM auth.uid() THEN
    RAISE EXCEPTION 'Unauthorized';
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM farms WHERE id = p_farm_id AND user_id = auth.uid()
  ) THEN
    RAISE EXCEPTION 'Farm not found or access denied';
  END IF;

  SELECT COALESCE(i.current_quantity, 0) INTO current_quantity
  FROM inventory_items AS i
  WHERE i.id = p_item_id
    AND i.farm_id = p_farm_id
    AND i.user_id = auth.uid()
  FOR UPDATE;

  IF NOT FOUND THEN
    RAISE EXCEPTION 'Inventory item not found';
  END IF;

  SELECT sm.quantity, sm.type INTO movement_quantity, movement_type
  FROM stock_movements AS sm
  WHERE sm.id = p_movement_id
    AND sm.inventory_item_id = p_item_id
    AND sm.farm_id = p_farm_id
    AND sm.user_id = auth.uid()
  FOR UPDATE;

  IF NOT FOUND THEN
    RAISE EXCEPTION 'Stock movement not found';
  END IF;

  IF movement_quantity IS NULL OR movement_quantity <= 0 OR movement_type NOT IN ('in', 'out') THEN
    RAISE EXCEPTION 'Invalid stock movement';
  END IF;

  new_quantity := CASE WHEN movement_type = 'in'
    THEN current_quantity - movement_quantity
    ELSE current_quantity + movement_quantity
  END;

  IF new_quantity < 0 THEN
    RAISE EXCEPTION 'Cannot delete this movement because it would result in negative stock';
  END IF;

  UPDATE inventory_items
  SET current_quantity = new_quantity, updated_at = now()
  WHERE id = p_item_id AND farm_id = p_farm_id AND user_id = auth.uid();

  DELETE FROM stock_movements
  WHERE id = p_movement_id
    AND inventory_item_id = p_item_id
    AND farm_id = p_farm_id
    AND user_id = auth.uid();

  RETURN jsonb_build_object('current_quantity', new_quantity);
END;
$$;

REVOKE ALL ON FUNCTION public.delete_inventory_movement(uuid, uuid, uuid, uuid) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.delete_inventory_movement(uuid, uuid, uuid, uuid) TO authenticated;
